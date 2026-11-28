import type { PlainDate } from "./dates";

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // tanpa 0/O/1/I agar mudah dibaca

/** Nomor order mudah dibaca, mis. EA-20261128-K7Q2M. */
export function buildOrderNumber(today: PlainDate, random: () => number = Math.random): string {
  let suffix = "";
  for (let i = 0; i < 5; i++) suffix += ALPHABET[Math.floor(random() * ALPHABET.length)];
  return `EA-${today.replaceAll("-", "")}-${suffix}`;
}

/** Semua akun dalam order Under IB sudah ada di daftar akun IB terverifikasi? */
export function allAccountsVerified(accountNumbers: string[], verified: Iterable<string>): boolean {
  const set = new Set(verified);
  return accountNumbers.length > 0 && accountNumbers.every((a) => set.has(a));
}
