/**
 * Utilitas tanggal. Semua aturan bisnis bekerja dengan "tanggal WIB" berbentuk
 * string `YYYY-MM-DD` (PlainDate) agar tidak terpengaruh zona waktu server.
 */

export const TIMEZONE = "Asia/Jakarta";

export type PlainDate = string; // "YYYY-MM-DD"

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function parts(d: PlainDate): [number, number, number] {
  const m = DATE_RE.exec(d);
  if (!m) throw new Error(`Tanggal tidak valid: ${d}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

function fromUtc(dt: Date): PlainDate {
  return dt.toISOString().slice(0, 10);
}

function toUtc(d: PlainDate): Date {
  const [y, m, day] = parts(d);
  return new Date(Date.UTC(y, m - 1, day));
}

/** Tanggal hari ini (atau dari `now`) di zona WIB. */
export function todayWib(now: Date = new Date()): PlainDate {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return fmt.format(now); // en-CA → YYYY-MM-DD
}

/** Tanggal WIB dari sebuah instant. */
export function wibDateOf(instant: Date): PlainDate {
  return todayWib(instant);
}

export function addDays(d: PlainDate, days: number): PlainDate {
  const dt = toUtc(d);
  dt.setUTCDate(dt.getUTCDate() + days);
  return fromUtc(dt);
}

function daysInMonth(year: number, month1: number): number {
  return new Date(Date.UTC(year, month1, 0)).getUTCDate();
}

/** Tambah bulan kalender, tanggal dipotong ke akhir bulan bila perlu. */
export function addMonthsClamped(d: PlainDate, months: number): { date: PlainDate; clamped: boolean } {
  const [y, m, day] = parts(d);
  const idx = y * 12 + (m - 1) + months;
  const ny = Math.floor(idx / 12);
  const nm = (idx % 12) + 1;
  const dim = daysInMonth(ny, nm);
  const nd = Math.min(day, dim);
  const date = `${ny}-${String(nm).padStart(2, "0")}-${String(nd).padStart(2, "0")}`;
  return { date, clamped: nd !== day };
}

/** Selisih hari b − a. */
export function diffDays(a: PlainDate, b: PlainDate): number {
  return Math.round((toUtc(b).getTime() - toUtc(a).getTime()) / 86_400_000);
}

export function compareDates(a: PlainDate, b: PlainDate): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Konversi PlainDate ↔ Date untuk kolom Prisma `@db.Date` (disimpan sebagai tengah malam UTC). */
export function plainToDbDate(d: PlainDate): Date {
  return toUtc(d);
}

export function dbDateToPlain(d: Date): PlainDate {
  return fromUtc(d);
}

/** Format tampilan Indonesia, mis. "1 Des 2026". */
export function formatTanggal(d: PlainDate): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(toUtc(d));
}

/** Format tanggal + jam WIB dari instant, mis. "28 Nov 2026 14.05 WIB". */
export function formatWaktuWib(instant: Date): string {
  return (
    new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: TIMEZONE,
    }).format(instant) + " WIB"
  );
}
