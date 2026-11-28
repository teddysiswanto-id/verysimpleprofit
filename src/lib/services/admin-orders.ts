import "server-only";
import { db } from "../db";
import { audit } from "../audit";
import { formatRupiah } from "../domain/pricing";
import { assertTransition } from "../domain/order-status";
import type { OrderStatus } from "../domain/types";
import { sendEmail } from "../email/mailer";
import { getSettings } from "../settings";
import { OrderError, orderLink, sendPaymentInstructions } from "./orders";

/**
 * Ubah status order hanya jika status saat ini masih `from` (aman dari klik ganda / dua admin bersamaan).
 */
async function moveStatus(orderId: string, from: OrderStatus, to: OrderStatus, data: Record<string, unknown> = {}) {
  assertTransition(from, to);
  const res = await db.order.updateMany({ where: { id: orderId, status: from }, data: { status: to, ...data } });
  if (res.count === 0) throw new OrderError("Status order sudah berubah. Muat ulang halaman.");
}

async function loadOrder(orderId: string) {
  const o = await db.order.findUnique({ where: { id: orderId }, include: { user: true, product: true, accounts: true } });
  if (!o) throw new OrderError("Order tidak ditemukan.");
  return o;
}

/** Admin menyetujui status IB semua akun → order masuk Menunggu Pembayaran. */
export async function approveIb(orderId: string, adminId: string, brokerId: string) {
  const o = await loadOrder(orderId);
  const broker = await db.broker.findUnique({ where: { id: brokerId } });
  if (!broker) throw new OrderError("Pilih broker.");

  const settings = await getSettings();
  const now = new Date();
  assertTransition("VERIFYING_IB", "UNPAID");
  // Satu transaksi: status, flag akun, dan daftar akun IB berubah bersamaan atau tidak sama sekali.
  await db.$transaction(async (tx) => {
    const res = await tx.order.updateMany({
      where: { id: o.id, status: "VERIFYING_IB" },
      data: { status: "UNPAID", payDeadline: new Date(now.getTime() + settings.payDeadlineHours * 3_600_000) },
    });
    if (res.count === 0) throw new OrderError("Status order sudah berubah. Muat ulang halaman.");
    await tx.orderAccount.updateMany({ where: { orderId: o.id }, data: { ibVerified: true } });
    for (const a of o.accounts) {
      await tx.ibAccount.upsert({
        where: { brokerId_accountNumber: { brokerId, accountNumber: a.accountNumber } },
        create: { brokerId, accountNumber: a.accountNumber, userId: o.userId, source: "ORDER", verifiedAt: now, verifiedBy: adminId },
        update: { verifiedAt: now, verifiedBy: adminId, userId: o.userId },
      });
    }
  });
  await audit(adminId, "order.ib_approve", "order", o.id, { brokerId });
  await sendPaymentInstructions(o.id);
}

/** Admin menolak status IB → order Ditolak, member diminta order ulang dengan harga Non-IB. */
export async function rejectIb(orderId: string, adminId: string, reason: string) {
  const o = await loadOrder(orderId);
  await moveStatus(o.id, "VERIFYING_IB", "REJECTED", { rejectReason: reason });
  await audit(adminId, "order.ib_reject", "order", o.id, { reason });
  await sendEmail(o.user.email, "ib_rejected", {
    nama: o.user.name,
    order: o.number,
    alasan: reason,
    link: orderLink(o.id),
  });
}

/** Admin menyetujui pembayaran → Menunggu File. */
export async function approvePayment(orderId: string, adminId: string) {
  const o = await loadOrder(orderId);
  await moveStatus(o.id, "VERIFYING", "AWAITING_FILE");
  await db.payment.updateMany({
    where: { orderId: o.id, status: "PENDING" },
    data: { status: "APPROVED", verifiedBy: adminId, verifiedAt: new Date() },
  });
  await audit(adminId, "payment.approve", "order", o.id, { total: o.total });
  await sendEmail(o.user.email, "payment_approved", {
    nama: o.user.name,
    order: o.number,
    produk: o.product.name,
    total: formatRupiah(o.total),
    link: orderLink(o.id),
  });
}

/**
 * Admin menolak pembayaran.
 * - mode "reupload": bukti tidak jelas/nominal kurang → kembali Menunggu Pembayaran (batas waktu diperpanjang).
 * - mode "reject": order ditolak.
 */
export async function rejectPayment(orderId: string, adminId: string, reason: string, mode: "reupload" | "reject") {
  const o = await loadOrder(orderId);
  if (mode === "reupload") {
    const settings = await getSettings();
    await moveStatus(o.id, "VERIFYING", "UNPAID", {
      payDeadline: new Date(Date.now() + settings.payDeadlineHours * 3_600_000),
    });
  } else {
    await moveStatus(o.id, "VERIFYING", "REJECTED", { rejectReason: reason });
  }
  await db.payment.updateMany({
    where: { orderId: o.id, status: "PENDING" },
    data: { status: "REJECTED", verifiedBy: adminId, verifiedAt: new Date(), note: reason },
  });
  await audit(adminId, "payment.reject", "order", o.id, { reason, mode });
  await sendEmail(o.user.email, "payment_rejected", {
    nama: o.user.name,
    order: o.number,
    alasan: mode === "reupload" ? `${reason} Silakan unggah ulang bukti pembayaran.` : reason,
    link: orderLink(o.id),
  });
}
