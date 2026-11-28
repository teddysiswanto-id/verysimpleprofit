import type { IbStatus } from "./types";

export interface PriceInput {
  priceIb: number;     // per akun per bulan
  priceNonIb: number;  // per akun per bulan
  ibStatus: IbStatus;
  months: number;
  accounts: number;
  discountPercent: number; // diskon untuk durasi terpilih, 0–100
}

export interface PriceBreakdown {
  pricePerAccount: number; // per bulan, sebelum diskon
  gross: number;           // sebelum diskon
  discount: number;        // nominal diskon
  subtotal: number;        // setelah diskon, sebelum kode unik
}

/**
 * Total = harga per akun per bulan × jumlah akun × jumlah bulan, dikurangi diskon durasi.
 * Harga per akun mengikuti status IB.
 */
export function calculatePrice(input: PriceInput): PriceBreakdown {
  const { ibStatus, months, accounts, discountPercent } = input;
  if (!Number.isInteger(months) || months < 1) throw new Error("Durasi minimal 1 bulan");
  if (!Number.isInteger(accounts) || accounts < 1) throw new Error("Minimal 1 akun");
  if (discountPercent < 0 || discountPercent > 100) throw new Error("Diskon tidak valid");

  const pricePerAccount = ibStatus === "UNDER_IB" ? input.priceIb : input.priceNonIb;
  const gross = pricePerAccount * months * accounts;
  const discount = Math.round((gross * discountPercent) / 100);
  return { pricePerAccount, gross, discount, subtotal: gross - discount };
}

/** Kode unik 1–999 yang tidak dipakai order lain yang masih menunggu pembayaran. */
export function pickUniqueCode(taken: Iterable<number>, random: () => number = Math.random): number {
  const used = new Set(taken);
  if (used.size >= 999) throw new Error("Kode unik habis, coba lagi nanti");
  // Coba acak dulu, lalu cari berurutan bila sial.
  for (let i = 0; i < 50; i++) {
    const code = 1 + Math.floor(random() * 999);
    if (!used.has(code)) return code;
  }
  for (let code = 1; code <= 999; code++) if (!used.has(code)) return code;
  throw new Error("Kode unik habis");
}

export function formatRupiah(n: number): string {
  return "Rp" + new Intl.NumberFormat("id-ID").format(n);
}
