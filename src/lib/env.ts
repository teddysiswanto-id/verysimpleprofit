import "server-only";
import { z } from "zod";

/**
 * Variabel lingkungan server. Divalidasi saat pertama dipakai (bukan saat build),
 * agar `next build` tetap jalan meski sebagian rahasia belum diisi.
 */
const schema = z.object({
  DATABASE_URL: z.string().min(1),
  APP_URL: z.string().url(),
  FIREBASE_SERVICE_ACCOUNT_JSON: z.string().min(1),
  SMTP_HOST: z.string().min(1),
  SMTP_PORT: z.coerce.number().default(465),
  SMTP_USER: z.string().min(1),
  SMTP_PASS: z.string().min(1),
  MAIL_FROM: z.string().min(1),
  ADMIN_EMAIL: z.string().email(),
  ENCRYPTION_KEY: z.string().min(32),
  CRON_SECRET: z.string().min(16),
  R2_ACCOUNT_ID: z.string().min(1),
  R2_ACCESS_KEY_ID: z.string().min(1),
  R2_SECRET_ACCESS_KEY: z.string().min(1),
  R2_PRIVATE_BUCKET: z.string().min(1),
  R2_PUBLIC_BUCKET: z.string().min(1),
  R2_PUBLIC_URL: z.string().url(),
});

export type Env = z.infer<typeof schema>;

let cached: Env | null = null;

export function env(): Env {
  if (cached) return cached;
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const missing = parsed.error.issues.map((i) => i.path.join(".")).join(", ");
    throw new Error(`Variabel lingkungan belum lengkap/valid: ${missing}`);
  }
  cached = parsed.data;
  return cached;
}
