/**
 * Parser teks sederhana untuk form admin (agar admin tidak perlu menulis JSON).
 */

/** "1:0, 3:5, 6:10" atau baris per baris → [{months, discountPercent}] */
export function parseDurations(text: string): { months: number; discountPercent: number }[] {
  const out = new Map<number, number>();
  for (const part of text.split(/[,\n]/)) {
    const t = part.trim();
    if (!t) continue;
    const m = /^(\d{1,2})\s*(?:[:=]\s*(\d{1,2}))?\s*%?$/.exec(t);
    if (!m) throw new Error(`Format durasi tidak dikenali: "${t}". Contoh: 1:0, 3:5, 6:10`);
    const months = Number(m[1]);
    const disc = m[2] ? Number(m[2]) : 0;
    if (months < 1 || months > 36) throw new Error("Durasi harus 1–36 bulan");
    if (disc < 0 || disc > 90) throw new Error("Diskon harus 0–90%");
    out.set(months, disc);
  }
  if (!out.size) throw new Error("Isi minimal satu durasi, mis. 1:0");
  return [...out.entries()].sort((a, b) => a[0] - b[0]).map(([months, discountPercent]) => ({ months, discountPercent }));
}

export function formatDurations(d: { months: number; discountPercent: number }[]): string {
  return d.map((x) => `${x.months}:${x.discountPercent}`).join(", ");
}

/** Baris "2025-01, 10000" → [{t, v}] untuk grafik equity. */
export function parseEquity(text: string): { t: string; v: number }[] {
  const out: { t: string; v: number }[] = [];
  for (const line of text.split("\n")) {
    const t = line.trim();
    if (!t) continue;
    const m = /^([^,;\t]+)[,;\t]\s*(-?[\d.]+)$/.exec(t);
    if (!m) throw new Error(`Baris equity tidak valid: "${t}". Contoh: 2025-01, 10000`);
    out.push({ t: m[1].trim(), v: Number(m[2]) });
  }
  return out;
}

export function formatEquity(json: unknown): string {
  if (!Array.isArray(json)) return "";
  return json.map((p: { t?: string; v?: number }) => `${p.t}, ${p.v}`).join("\n");
}

/** Baris "BCA | 1234567890 | Nama Pemilik" → rekening */
export function parseBanks(text: string): { bank: string; number: string; holder: string }[] {
  const out: { bank: string; number: string; holder: string }[] = [];
  for (const line of text.split("\n")) {
    const t = line.trim();
    if (!t) continue;
    const parts = t.split("|").map((s) => s.trim());
    if (parts.length !== 3 || parts.some((p) => !p)) {
      throw new Error(`Format rekening: "Bank | Nomor | Nama pemilik". Baris salah: "${t}"`);
    }
    out.push({ bank: parts[0], number: parts[1], holder: parts[2] });
  }
  return out;
}

export function formatBanksText(b: { bank: string; number: string; holder: string }[]): string {
  return b.map((x) => `${x.bank} | ${x.number} | ${x.holder}`).join("\n");
}
