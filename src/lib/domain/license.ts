import { addDays, addMonthsClamped, compareDates, diffDays, type PlainDate } from "./dates";
import type { OrderStatus } from "./types";

/**
 * Tanggal berakhir untuk masa sewa `months` bulan yang dimulai `start` (inklusif).
 * Contoh: 1 Des + 1 bulan → 31 Des. 31 Jan + 1 bulan → 28 Feb.
 */
export function computeEndDate(start: PlainDate, months: number): PlainDate {
  const { date, clamped } = addMonthsClamped(start, months);
  return clamped ? date : addDays(date, -1);
}

export interface ActivationInput {
  today: PlainDate;                 // tanggal WIB saat file pertama diunggah
  months: number;
  parent?: {
    endsOn: PlainDate;              // tanggal berakhir order induk
  };
  orderCreatedOn: PlainDate;        // tanggal WIB order perpanjangan dibuat
}

/**
 * Menentukan masa aktif saat order diaktifkan.
 * - Order biasa: mulai hari ini.
 * - Perpanjangan yang dipesan sebelum/pada tanggal berakhir induk: sambung dari tanggal berakhir induk.
 * - Perpanjangan setelah induk berakhir: mulai hari aktivasi.
 */
export function computeActivation(input: ActivationInput): { startsOn: PlainDate; endsOn: PlainDate } {
  let startsOn = input.today;
  if (input.parent && compareDates(input.orderCreatedOn, input.parent.endsOn) <= 0) {
    startsOn = addDays(input.parent.endsOn, 1);
  }
  return { startsOn, endsOn: computeEndDate(startsOn, input.months) };
}

/** Sisa hari termasuk hari ini (hari terakhir = 1). Negatif/0 berarti sudah lewat. */
export function daysLeft(today: PlainDate, endsOn: PlainDate): number {
  return diffDays(today, endsOn) + 1;
}

export const EXPIRING_DAYS = 7;

/**
 * Status lisensi berikutnya menurut tanggal (dipakai cron harian).
 * Mengembalikan null jika tidak perlu berubah.
 */
export function nextLicenseStatus(status: OrderStatus, today: PlainDate, endsOn: PlainDate): OrderStatus | null {
  if (status !== "ACTIVE" && status !== "EXPIRING") return null;
  if (compareDates(today, endsOn) > 0) return "ENDED";
  if (status === "ACTIVE" && diffDays(today, endsOn) <= EXPIRING_DAYS) return "EXPIRING";
  return null;
}

export type Reminder = "H7" | "H1";

/** Pengingat yang perlu dikirim hari ini. */
export function dueReminders(
  today: PlainDate,
  endsOn: PlainDate,
  sent: { h7: boolean; h1: boolean },
): Reminder[] {
  const d = diffDays(today, endsOn);
  if (d < 0) return [];
  const out: Reminder[] = [];
  if (!sent.h7 && d <= 7 && d > 1) out.push("H7");
  if (!sent.h1 && d <= 1) out.push("H1");
  return out;
}
