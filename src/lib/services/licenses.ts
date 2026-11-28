import "server-only";
import { db } from "../db";
import { audit } from "../audit";
import { dbDateToPlain, formatTanggal, plainToDbDate, todayWib, wibDateOf } from "../domain/dates";
import { computeActivation } from "../domain/license";
import { checkUpload } from "../domain/validation";
import { sendEmail } from "../email/mailer";
import { putFile, signedDownloadUrl } from "../storage";
import { env } from "../env";
import { OrderError } from "./orders";

const UPLOADABLE = ["AWAITING_FILE", "ACTIVE", "EXPIRING"] as const;

/**
 * Admin mengunggah file EA hasil kompilasi untuk sebuah order.
 * - Order Menunggu File (pertama kali): masa aktif dihitung, status → Aktif, member diberi email.
 * - Order Aktif/Akan Berakhir (mis. koreksi atau ganti akun): versi baru, masa aktif tetap.
 * - Versi lama & file order induk (perpanjangan) diarsipkan dan tidak bisa diunduh lagi.
 */
export async function uploadLicenseFile(orderId: string, adminId: string, file: File, note?: string) {
  const order = await db.order.findUnique({
    where: { id: orderId },
    include: { user: true, product: true, parentOrder: true, licenseFiles: { select: { version: true } } },
  });
  if (!order) throw new OrderError("Order tidak ditemukan.");
  if (!(UPLOADABLE as readonly string[]).includes(order.status)) {
    throw new OrderError("File hanya bisa diunggah untuk order Menunggu File, Aktif, atau Akan Berakhir.");
  }
  const problem = checkUpload("license", file);
  if (problem) throw new OrderError(problem);

  const ext = file.name.toLowerCase().endsWith(".ex5") ? ".ex5" : ".ex4";
  const expectedExt = order.product.platform === "MT5" ? ".ex5" : ".ex4";
  if (ext !== expectedExt) throw new OrderError(`Produk ${order.product.platform} membutuhkan file ${expectedExt}.`);

  const key = await putFile("private", `licenses/${order.id}`, file);
  const version = Math.max(0, ...order.licenseFiles.map((l) => l.version)) + 1;
  const firstActivation = order.status === "AWAITING_FILE" && !order.activatedAt;

  const activation = firstActivation
    ? computeActivation({
        today: todayWib(),
        months: order.months,
        parent: order.parentOrder?.endsOn ? { endsOn: dbDateToPlain(order.parentOrder.endsOn) } : undefined,
        orderCreatedOn: wibDateOf(order.createdAt),
      })
    : null;

  await db.$transaction(async (tx) => {
    // Kunci status: hanya lanjut jika status belum berubah sejak dibaca.
    const res = await tx.order.updateMany({
      where: { id: order.id, status: order.status },
      data:
        order.status === "AWAITING_FILE"
          ? {
              status: "ACTIVE",
              ...(activation
                ? {
                    activatedAt: new Date(),
                    startsOn: plainToDbDate(activation.startsOn),
                    endsOn: plainToDbDate(activation.endsOn),
                  }
                : {}),
            }
          : {},
    });
    if (res.count === 0) throw new OrderError("Status order sudah berubah. Muat ulang halaman.");

    await tx.licenseFile.updateMany({ where: { orderId: order.id, isActive: true }, data: { isActive: false } });
    if (order.parentOrderId) {
      await tx.licenseFile.updateMany({ where: { orderId: order.parentOrderId, isActive: true }, data: { isActive: false } });
    }
    await tx.licenseFile.create({
      data: { orderId: order.id, version, fileKey: key, fileName: file.name.slice(0, 200), uploadedBy: adminId },
    });
  });

  await audit(adminId, "license.upload", "order", order.id, { version, note: note ?? null, activation });

  const endsOn = activation?.endsOn ?? (order.endsOn ? dbDateToPlain(order.endsOn) : null);
  await sendEmail(order.user.email, "file_ready", {
    nama: order.user.name,
    order: order.number,
    produk: order.product.name,
    tanggal_berakhir: endsOn ? formatTanggal(endsOn) : "-",
    link: `${env().APP_URL}/member/lisensi`,
  });

  return { version, activation };
}

/**
 * Link unduh 10 menit untuk pemilik order (atau admin).
 * Member hanya boleh mengunduh saat lisensi Aktif/Akan Berakhir dan file masih aktif.
 */
export async function licenseDownloadUrl(orderId: string, user: { id: string; role: string }, fileId?: string) {
  const isAdmin = user.role === "ADMIN";
  const order = await db.order.findFirst({
    where: { id: orderId, ...(isAdmin ? {} : { userId: user.id }) },
    include: { product: true },
  });
  if (!order) return null;

  const file = await db.licenseFile.findFirst({
    where: isAdmin && fileId ? { id: fileId, orderId } : { orderId, isActive: true },
    orderBy: { version: "desc" },
  });
  if (!file) return null;
  if (!isAdmin && order.status !== "ACTIVE" && order.status !== "EXPIRING") return null;

  const ext = file.fileName.toLowerCase().endsWith(".ex5") ? ".ex5" : ".ex4";
  const name = `${order.product.slug}-${order.number}-v${file.version}${ext}`;
  await audit(user.id, "license.download", "order", order.id, { version: file.version });
  return signedDownloadUrl(file.fileKey, name, 600);
}
