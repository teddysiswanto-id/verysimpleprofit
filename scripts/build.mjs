/**
 * Build produksi (dipakai Hostinger: `npm run build`).
 *
 * 1. prisma generate
 * 2. prisma migrate deploy — hanya jika DATABASE_URL tersedia.
 *    DIRECT_URL otomatis diturunkan dari DATABASE_URL jika belum diisi
 *    (Neon: hapus "-pooler" dari host).
 * 3. next build
 *
 * Kenapa: Prisma menolak schema (error "Prisma schema validation - (get-config wasm)")
 * bila salah satu env("DATABASE_URL") / env("DIRECT_URL") tidak ada saat build.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

// Baca .env lokal bila ada (di Hostinger, env diisi lewat hPanel).
if (existsSync(".env")) {
  for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (!m || process.env[m[1]] !== undefined) continue;
    let v = m[2].replace(/\s+#.*$/, "");
    if (/^".*"$/.test(v) || /^'.*'$/.test(v)) v = v.slice(1, -1);
    process.env[m[1]] = v;
  }
}

const env = process.env;
const isSet = (k) => typeof env[k] === "string" && env[k].trim() !== "";

if (isSet("DATABASE_URL") && !isSet("DIRECT_URL")) {
  env.DIRECT_URL = env.DATABASE_URL.replace("-pooler.", ".");
  console.log("[build] DIRECT_URL tidak diisi → memakai DATABASE_URL (tanpa -pooler).");
}

function run(label, bin, args) {
  console.log(`\n[build] ${label}`);
  const res = spawnSync(process.execPath, [bin, ...args], { stdio: "inherit", env });
  if (res.status !== 0) {
    console.error(`\n[build] GAGAL di langkah: ${label}`);
    process.exit(res.status ?? 1);
  }
}

const prismaBin = require.resolve("prisma/build/index.js");
const nextBin = require.resolve("next/dist/bin/next");

run("prisma generate", prismaBin, ["generate"]);

if (isSet("DATABASE_URL")) {
  run("prisma migrate deploy", prismaBin, ["migrate", "deploy"]);
} else {
  console.warn(
    [
      "",
      "================================================================",
      "[build] PERINGATAN: DATABASE_URL belum diisi.",
      "        Migrasi database DILEWATI. Aplikasi tetap di-build, tetapi",
      "        tidak akan berfungsi sampai DATABASE_URL & DIRECT_URL diisi",
      "        di hPanel → Node.js → Environment variables, lalu deploy ulang.",
      "================================================================",
      "",
    ].join("\n"),
  );
  // Prisma Client tetap perlu nilai URL saat build halaman; pakai placeholder yang tidak terhubung.
  env.DATABASE_URL = "postgresql://belum-diisi:belum-diisi@127.0.0.1:5432/belum_diisi";
  env.DIRECT_URL = env.DATABASE_URL;
}

run("next build", nextBin, ["build"]);
console.log("\n[build] Selesai.");
