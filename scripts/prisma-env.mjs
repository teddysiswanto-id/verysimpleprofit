/**
 * Menyiapkan DATABASE_URL & DIRECT_URL sebelum perintah Prisma dijalankan
 * (postinstall, build). Prisma menolak schema dengan error
 * "Prisma schema validation - (get-config wasm)" bila salah satu variabel
 * tidak ada, dan error P1013 bila formatnya salah.
 *
 * - Membaca .env lokal bila ada (di Hostinger, env diisi lewat hPanel).
 * - Membersihkan nilai yang ditempel dari Neon: spasi, tanda kutip, awalan "psql".
 * - DIRECT_URL kosong → diturunkan dari DATABASE_URL (hapus "-pooler").
 * - DATABASE_URL kosong → placeholder (tidak terhubung), supaya generate/build
 *   tetap jalan. Pemanggil memutuskan apakah migrasi dilewati.
 */
import { existsSync, readFileSync } from "node:fs";

export const PLACEHOLDER_URL = "postgresql://belum-diisi:belum-diisi@127.0.0.1:5432/belum_diisi";

export function cleanDbUrl(raw) {
  if (typeof raw !== "string") return "";
  let v = raw.trim();
  v = v.replace(/^psql\s+/i, "").trim();
  if (/^(["']).*\1$/.test(v)) v = v.slice(1, -1).trim();
  return v;
}

function loadDotEnv() {
  if (!existsSync(".env")) return;
  for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (!m || process.env[m[1]] !== undefined) continue;
    let v = m[2].replace(/\s+#.*$/, "");
    if (/^".*"$/.test(v) || /^'.*'$/.test(v)) v = v.slice(1, -1);
    process.env[m[1]] = v;
  }
}

/** Deskripsi aman (tanpa password) untuk log. */
function describe(v) {
  const scheme = /^([a-z0-9+.-]*):\/\//i.exec(v)?.[1];
  return scheme ? `diawali "${scheme}://"` : `diawali "${v.slice(0, 6)}…" (panjang ${v.length})`;
}

/**
 * @returns {{ configured: boolean, problems: string[] }}
 */
export function prepareDbEnv() {
  loadDotEnv();
  const env = process.env;
  const problems = [];

  for (const k of ["DATABASE_URL", "DIRECT_URL"]) {
    const before = env[k];
    const after = cleanDbUrl(before);
    if (after) env[k] = after;
    else delete env[k];
    if (before && after && before !== after) {
      console.log(`[prisma-env] ${k} dibersihkan (spasi/tanda kutip/awalan "psql" dihapus).`);
    }
  }

  if (env.DATABASE_URL && !env.DIRECT_URL) {
    env.DIRECT_URL = env.DATABASE_URL.replace("-pooler.", ".");
    console.log("[prisma-env] DIRECT_URL tidak diisi → memakai DATABASE_URL (tanpa -pooler).");
  }

  for (const k of ["DATABASE_URL", "DIRECT_URL"]) {
    const v = env[k];
    if (v && !/^postgres(ql)?:\/\//i.test(v)) {
      problems.push(`${k} harus diawali "postgresql://", tetapi nilainya ${describe(v)}.`);
    }
  }

  const configured = Boolean(env.DATABASE_URL);
  if (!configured) {
    env.DATABASE_URL = PLACEHOLDER_URL;
    env.DIRECT_URL = PLACEHOLDER_URL;
  }
  return { configured, problems };
}
