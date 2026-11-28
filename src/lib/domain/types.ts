// Tipe domain yang sama dengan enum Prisma, ditulis ulang agar modul domain
// bisa diuji tanpa Prisma Client.

export type IbStatus = "UNDER_IB" | "NON_IB";

export type OrderStatus =
  | "VERIFYING_IB"
  | "UNPAID"
  | "VERIFYING"
  | "AWAITING_FILE"
  | "ACTIVE"
  | "EXPIRING"
  | "ENDED"
  | "EXPIRED"
  | "REJECTED";

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  VERIFYING_IB: "Menunggu Verifikasi IB",
  UNPAID: "Menunggu Pembayaran",
  VERIFYING: "Menunggu Verifikasi",
  AWAITING_FILE: "Menunggu File",
  ACTIVE: "Aktif",
  EXPIRING: "Akan Berakhir",
  ENDED: "Berakhir",
  EXPIRED: "Kedaluwarsa",
  REJECTED: "Ditolak",
};

export const IB_STATUS_LABEL: Record<IbStatus, string> = {
  UNDER_IB: "Under IB",
  NON_IB: "Non-IB",
};
