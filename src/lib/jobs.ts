import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { env } from "./env";
import { dbDateToPlain, formatTanggal, todayWib } from "./domain/dates";
import { dueReminders, nextLicenseStatus } from "./domain/license";
import { flushOutbox, sendEmail } from "./email/mailer";

async function track<T extends object>(job: string, fn: () => Promise<T>): Promise<T> {
  const run = await db.cronRun.create({ data: { job } });
  try {
    const result = await fn();
    await db.cronRun.update({ where: { id: run.id }, data: { finishedAt: new Date(), result: result as Prisma.InputJsonValue } });
    return result;
  } catch (err) {
    await db.cronRun.update({ where: { id: run.id }, data: { finishedAt: new Date(), result: { error: String(err) } } });
    throw err;
  }
}

/** Order belum dibayar yang lewat batas waktu → Kedaluwarsa. */
export async function expireUnpaidOrders(now = new Date()): Promise<number> {
  const res = await db.order.updateMany({
    where: { status: "UNPAID", payDeadline: { lt: now } },
    data: { status: "EXPIRED" },
  });
  return res.count;
}

/** Cron tiap 5 menit. */
export function runFrequent() {
  return track("frequent", async () => {
    const expired = await expireUnpaidOrders();
    const outbox = await flushOutbox();
    return { expired, ...outbox };
  });
}

/** Cron harian (00:05 WIB): status Akan Berakhir / Berakhir + email pengingat. */
export function runDaily(now = new Date()) {
  return track("daily", async () => {
    const today = todayWib(now);
    const link = `${env().APP_URL}/member/lisensi`;
    const orders = await db.order.findMany({
      where: { status: { in: ["ACTIVE", "EXPIRING"] }, endsOn: { not: null } },
      include: { user: true, product: true },
    });

    let expiring = 0;
    let ended = 0;
    let reminders = 0;

    for (const o of orders) {
      const endsOn = dbDateToPlain(o.endsOn!);
      const vars = {
        nama: o.user.name,
        order: o.number,
        produk: o.product.name,
        tanggal_berakhir: formatTanggal(endsOn),
        link,
      };

      const next = nextLicenseStatus(o.status, today, endsOn);
      if (next === "ENDED") {
        await db.order.update({ where: { id: o.id }, data: { status: "ENDED" } });
        await db.licenseFile.updateMany({ where: { orderId: o.id }, data: { isActive: false } });
        await sendEmail(o.user.email, "license_ended", vars);
        ended++;
        continue;
      }
      if (next === "EXPIRING") {
        await db.order.update({ where: { id: o.id }, data: { status: "EXPIRING" } });
        expiring++;
      }

      // Jangan kirim pengingat jika sudah ada perpanjangan yang aktif/dibayar.
      const renewed = await db.order.count({
        where: { parentOrderId: o.id, status: { in: ["VERIFYING", "AWAITING_FILE", "ACTIVE", "EXPIRING"] } },
      });
      if (renewed) continue;

      for (const r of dueReminders(today, endsOn, { h7: o.reminder7Sent, h1: o.reminder1Sent })) {
        await sendEmail(o.user.email, r === "H7" ? "license_h7" : "license_h1", vars);
        await db.order.update({
          where: { id: o.id },
          data: r === "H7" ? { reminder7Sent: true } : { reminder1Sent: true },
        });
        reminders++;
      }
    }
    return { today, expiring, ended, reminders };
  });
}
