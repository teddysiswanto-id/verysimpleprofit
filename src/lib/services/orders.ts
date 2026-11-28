import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "../db";
import { env } from "../env";
import { audit } from "../audit";
import { formatWaktuWib, todayWib } from "../domain/dates";
import { allAccountsVerified, buildOrderNumber } from "../domain/order-number";
import { HOLDS_UNIQUE_CODE, initialStatus } from "../domain/order-status";
import { calculatePrice, formatRupiah, pickUniqueCode } from "../domain/pricing";
import type { OrderForm } from "../domain/validation";
import { checkUpload } from "../domain/validation";
import { sendEmail } from "../email/mailer";
import { formatBanks, getSettings } from "../settings";
import { putFile } from "../storage";

export class OrderError extends Error {}

export function orderLink(orderId: string) {
  return `${env().APP_URL}/member/pesanan/${orderId}`;
}

export async function adminNotifyEmail(): Promise<string> {
  const s = await getSettings();
  return s.adminNotifyEmail || env().ADMIN_EMAIL;
}

/** Kirim email instruksi pembayaran (dipakai saat order dibuat & saat IB disetujui admin). */
export async function sendPaymentInstructions(orderId: string) {
  const o = await db.order.findUniqueOrThrow({ where: { id: orderId }, include: { user: true, product: true } });
  const s = await getSettings();
  await sendEmail(o.user.email, "order_created", {
    nama: o.user.name,
    order: o.number,
    produk: o.product.name,
    total: formatRupiah(o.total),
    rekening: formatBanks(s.banks),
    batas: o.payDeadline ? formatWaktuWib(o.payDeadline) : "-",
    link: orderLink(o.id),
  });
}

interface CreateOrderInput extends OrderForm {
  userId: string;
  parentOrderId?: string;
}

/**
 * Buat order EA.
 * - Harga dihitung ulang di server (tidak percaya angka dari browser).
 * - Under IB: jika semua akun sudah terverifikasi IB → langsung Menunggu Pembayaran;
 *   jika belum → Menunggu Verifikasi IB (instruksi bayar dikirim setelah admin menyetujui).
 */
export async function createOrder(input: CreateOrderInput) {
  const product = await db.product.findFirst({
    where: { id: input.productId, type: "EA", status: "ACTIVE" },
    include: { durations: true },
  });
  if (!product || product.priceIb == null || product.priceNonIb == null) {
    throw new OrderError("Produk tidak tersedia untuk dipesan.");
  }
  const duration = product.durations.find((d) => d.months === input.months);
  if (!duration) throw new OrderError("Durasi sewa tidak tersedia.");

  const accountNumbers = input.accounts.map((a) => a.accountNumber);
  let verified = false;
  if (input.ibStatus === "UNDER_IB") {
    const rows = await db.ibAccount.findMany({
      where: { accountNumber: { in: accountNumbers }, verifiedAt: { not: null } },
      select: { accountNumber: true },
    });
    verified = allAccountsVerified(accountNumbers, rows.map((r) => r.accountNumber));
  }

  const price = calculatePrice({
    priceIb: product.priceIb,
    priceNonIb: product.priceNonIb,
    ibStatus: input.ibStatus,
    months: input.months,
    accounts: input.accounts.length,
    discountPercent: duration.discountPercent,
  });

  const status = initialStatus(input.ibStatus, verified);
  const settings = await getSettings();
  const now = new Date();
  const payDeadline = status === "UNPAID" ? new Date(now.getTime() + settings.payDeadlineHours * 3_600_000) : null;

  // Kode unik & nomor order dijaga unik oleh index database; ulangi jika bentrok.
  for (let attempt = 0; attempt < 5; attempt++) {
    const taken = await db.order.findMany({
      where: { status: { in: [...HOLDS_UNIQUE_CODE] } },
      select: { uniqueCode: true },
    });
    const uniqueCode = pickUniqueCode(taken.map((t) => t.uniqueCode));
    try {
      const order = await db.order.create({
        data: {
          number: buildOrderNumber(todayWib(now)),
          userId: input.userId,
          productId: product.id,
          ibStatus: input.ibStatus,
          months: input.months,
          accountsCount: input.accounts.length,
          pricePerAccount: price.pricePerAccount,
          discountPercent: duration.discountPercent,
          subtotal: price.subtotal,
          uniqueCode,
          total: price.subtotal + uniqueCode,
          status,
          payDeadline,
          parentOrderId: input.parentOrderId ?? null,
          accounts: {
            create: input.accounts.map((a) => ({
              accountNumber: a.accountNumber,
              server: a.server,
              ibVerified: input.ibStatus === "UNDER_IB" && verified,
            })),
          },
        },
        include: { user: true },
      });

      await audit(input.userId, "order.create", "order", order.id, { status, total: order.total });

      if (status === "UNPAID") {
        await sendPaymentInstructions(order.id);
      } else {
        const vars = { nama: order.user.name, order: order.number, produk: product.name, link: orderLink(order.id) };
        await sendEmail(order.user.email, "order_ib_check", vars);
        await sendEmail(await adminNotifyEmail(), "ib_check_admin", {
          ...vars,
          akun: input.accounts.map((a) => `${a.accountNumber} (${a.server})`).join(", "),
          link: `${env().APP_URL}/admin/pesanan/${order.id}`,
        });
      }
      return order;
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") continue; // bentrok → coba lagi
      throw err;
    }
  }
  throw new OrderError("Sistem sedang sibuk, silakan coba lagi.");
}

/** Member mengunggah bukti transfer. */
export async function attachPaymentProof(orderId: string, userId: string, file: File) {
  const order = await db.order.findFirst({
    where: { id: orderId, userId },
    include: { user: true, product: true },
  });
  if (!order) throw new OrderError("Order tidak ditemukan.");
  if (order.status !== "UNPAID") throw new OrderError("Order ini tidak sedang menunggu pembayaran.");
  if (order.payDeadline && order.payDeadline < new Date()) {
    await db.order.update({ where: { id: order.id }, data: { status: "EXPIRED" } });
    throw new OrderError("Batas waktu pembayaran sudah lewat. Silakan buat order baru.");
  }
  const problem = checkUpload("proof", file);
  if (problem) throw new OrderError(problem);

  const key = await putFile("private", `proofs/${order.id}`, file);

  // Update bersyarat: hanya berhasil jika status masih UNPAID (mencegah klik ganda).
  const updated = await db.$transaction(async (tx) => {
    const res = await tx.order.updateMany({ where: { id: order.id, status: "UNPAID" }, data: { status: "VERIFYING" } });
    if (res.count === 0) return false;
    await tx.payment.create({ data: { orderId: order.id, amount: order.total, proofKey: key } });
    return true;
  });
  if (!updated) throw new OrderError("Bukti pembayaran sudah diterima sebelumnya.");

  await audit(userId, "payment.proof", "order", order.id);
  await sendEmail(await adminNotifyEmail(), "proof_uploaded_admin", {
    nama: order.user.name,
    order: order.number,
    produk: order.product.name,
    total: formatRupiah(order.total),
    link: `${env().APP_URL}/admin/pesanan/${order.id}`,
  });
}
