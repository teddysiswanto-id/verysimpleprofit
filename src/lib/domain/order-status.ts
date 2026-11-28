import type { OrderStatus } from "./types";

/**
 * Transisi status order yang sah.
 *
 * VERIFYING_IB → UNPAID → VERIFYING → AWAITING_FILE → ACTIVE → EXPIRING → ENDED
 *      ↘ REJECTED   ↘ EXPIRED  ↘ REJECTED / UNPAID (bukti ditolak, upload ulang)
 */
const TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  VERIFYING_IB: ["UNPAID", "REJECTED"],
  UNPAID: ["VERIFYING", "EXPIRED"],
  VERIFYING: ["AWAITING_FILE", "REJECTED", "UNPAID"],
  AWAITING_FILE: ["ACTIVE"],
  ACTIVE: ["EXPIRING", "ENDED"],
  EXPIRING: ["ENDED"],
  ENDED: [],
  EXPIRED: [],
  REJECTED: [],
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export function assertTransition(from: OrderStatus, to: OrderStatus): void {
  if (!canTransition(from, to)) {
    throw new Error(`Perubahan status tidak sah: ${from} → ${to}`);
  }
}

/** Status yang dianggap "lisensi berjalan" (boleh unduh, perpanjang, tambah akun). */
export const LICENSE_RUNNING: readonly OrderStatus[] = ["ACTIVE", "EXPIRING"];

/** Status yang masih menahan kode unik (belum lunas diverifikasi). */
export const HOLDS_UNIQUE_CODE: readonly OrderStatus[] = ["VERIFYING_IB", "UNPAID", "VERIFYING"];

/** Status awal order baru: Under IB menunggu verifikasi IB dulu sebelum bayar. */
export function initialStatus(ibStatus: "UNDER_IB" | "NON_IB", allAccountsVerified: boolean): OrderStatus {
  if (ibStatus === "UNDER_IB" && !allAccountsVerified) return "VERIFYING_IB";
  return "UNPAID";
}
