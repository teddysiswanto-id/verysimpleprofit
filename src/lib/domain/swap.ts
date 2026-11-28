import { addDays, compareDates, type PlainDate } from "./dates";
import type { IbStatus, OrderStatus } from "./types";

export const SWAP_INTERVAL_DAYS = 90;

export interface SwapCheckInput {
  today: PlainDate;
  ibStatus: IbStatus;
  orderStatus: OrderStatus;
  activatedOn: PlainDate | null;   // tanggal WIB order aktif
  lastSwapOn: PlainDate | null;    // tanggal WIB ganti akun terakhir yang disetujui
  hasPendingRequest: boolean;
}

export type SwapCheck =
  | { allowed: true }
  | { allowed: false; reason: "NOT_IB" | "NOT_ACTIVE" | "PENDING" | "TOO_SOON"; availableOn?: PlainDate };

/** Tanggal paling awal akun boleh diganti lagi. */
export function nextSwapDate(activatedOn: PlainDate, lastSwapOn: PlainDate | null): PlainDate {
  return addDays(lastSwapOn ?? activatedOn, SWAP_INTERVAL_DAYS);
}

/**
 * Aturan ganti akun (PRD 5.10):
 * hanya Under IB, hanya saat Aktif/Akan Berakhir, maks. 1x per 90 hari per akun.
 */
export function checkSwap(input: SwapCheckInput): SwapCheck {
  if (input.ibStatus !== "UNDER_IB") return { allowed: false, reason: "NOT_IB" };
  if ((input.orderStatus !== "ACTIVE" && input.orderStatus !== "EXPIRING") || !input.activatedOn) {
    return { allowed: false, reason: "NOT_ACTIVE" };
  }
  if (input.hasPendingRequest) return { allowed: false, reason: "PENDING" };
  const availableOn = nextSwapDate(input.activatedOn, input.lastSwapOn);
  if (compareDates(input.today, availableOn) < 0) {
    return { allowed: false, reason: "TOO_SOON", availableOn };
  }
  return { allowed: true };
}

export const SWAP_REASON_TEXT: Record<Exclude<SwapCheck, { allowed: true }>["reason"], string> = {
  NOT_IB: "Ganti akun hanya untuk order Under IB.",
  NOT_ACTIVE: "Ganti akun hanya saat lisensi aktif.",
  PENDING: "Pengajuan ganti akun sedang diproses.",
  TOO_SOON: "Ganti akun tersedia lagi mulai",
};
