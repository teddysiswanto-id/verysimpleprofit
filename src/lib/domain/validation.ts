import { z } from "zod";

/** Nomor WhatsApp Indonesia → format 62xxxxxxxxxx. */
export function normalizeWhatsapp(input: string): string | null {
  let d = input.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  if (d.startsWith("0")) d = "62" + d.slice(1);
  if (d.startsWith("8")) d = "62" + d;
  return /^62\d{8,13}$/.test(d) ? d : null;
}

export const accountSchema = z.object({
  accountNumber: z
    .string()
    .trim()
    .regex(/^\d{4,15}$/, "Nomor akun harus 4–15 digit angka"),
  server: z.string().trim().min(2, "Server wajib diisi").max(100),
});

export const orderFormSchema = z
  .object({
    productId: z.string().min(1),
    ibStatus: z.enum(["UNDER_IB", "NON_IB"]),
    months: z.coerce.number().int().min(1).max(36),
    accounts: z.array(accountSchema).min(1, "Minimal 1 akun").max(50, "Maksimal 50 akun per order"),
    agree: z.literal(true, { errorMap: () => ({ message: "Anda harus menyetujui Syarat & Ketentuan" }) }),
  })
  .superRefine((v, ctx) => {
    const seen = new Set<string>();
    v.accounts.forEach((a, i) => {
      if (seen.has(a.accountNumber)) {
        ctx.addIssue({ code: "custom", path: ["accounts", i, "accountNumber"], message: "Nomor akun ganda" });
      }
      seen.add(a.accountNumber);
    });
  });

export type OrderForm = z.infer<typeof orderFormSchema>;

/** Batas ukuran & tipe upload. */
export const UPLOAD_RULES = {
  proof: { maxBytes: 5 * 1024 * 1024, types: ["image/jpeg", "image/png", "image/webp", "application/pdf"], ext: [".jpg", ".jpeg", ".png", ".webp", ".pdf"] },
  license: { maxBytes: 10 * 1024 * 1024, types: [], ext: [".ex4", ".ex5"] },
  image: { maxBytes: 5 * 1024 * 1024, types: ["image/jpeg", "image/png", "image/webp", "image/gif"], ext: [".jpg", ".jpeg", ".png", ".webp", ".gif"] },
} as const;

export function checkUpload(
  kind: keyof typeof UPLOAD_RULES,
  file: { name: string; size: number; type: string },
): string | null {
  const rule = UPLOAD_RULES[kind];
  const ext = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
  if (!(rule.ext as readonly string[]).includes(ext)) return `Tipe file harus ${rule.ext.join(", ")}`;
  if (rule.types.length && !(rule.types as readonly string[]).includes(file.type)) return "Tipe file tidak didukung";
  if (file.size > rule.maxBytes) return `Ukuran maksimal ${Math.round(rule.maxBytes / 1024 / 1024)} MB`;
  if (file.size === 0) return "File kosong";
  return null;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
