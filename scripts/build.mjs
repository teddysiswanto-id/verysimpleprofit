/**
 * Build produksi (dipakai Hostinger: `npm run build`).
 *
 * 1. Siapkan env database (lihat prisma-env.mjs).
 * 2. prisma generate
 * 3. prisma migrate deploy — hanya jika DATABASE_URL diisi.
 * 4. next build
 */
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { prepareDbEnv } from "./prisma-env.mjs";

const require = createRequire(import.meta.url);
const { configured, problems } = prepareDbEnv();

const line = "================================================================";

if (problems.length) {
  console.error(
    [
      "",
      line,
      "[build] GAGAL: format connection string database salah.",
      ...problems.map((p) => `        - ${p}`),
      "        Salin ulang dari Neon → Connect → pilih tampilan \"Connection string\"",
      "        (bukan \"psql\"), tempel apa adanya tanpa tanda kutip di",
      "        hPanel → Node.js → Environment variables, lalu deploy ulang.",
      line,
      "",
    ].join("\n"),
  );
  process.exit(1);
}

function run(label, bin, args) {
  console.log(`\n[build] ${label}`);
  const res = spawnSync(process.execPath, [bin, ...args], { stdio: "inherit", env: process.env });
  if (res.status !== 0) {
    console.error(`\n[build] GAGAL di langkah: ${label}`);
    process.exit(res.status ?? 1);
  }
}

const prismaBin = require.resolve("prisma/build/index.js");
const nextBin = require.resolve("next/dist/bin/next");

run("prisma generate", prismaBin, ["generate"]);

if (configured) {
  run("prisma migrate deploy", prismaBin, ["migrate", "deploy"]);
} else {
  console.warn(
    [
      "",
      line,
      "[build] PERINGATAN: DATABASE_URL belum diisi.",
      "        Migrasi database DILEWATI. Aplikasi tetap di-build, tetapi",
      "        tidak akan berfungsi sampai DATABASE_URL diisi di",
      "        hPanel → Node.js → Environment variables, lalu deploy ulang.",
      line,
      "",
    ].join("\n"),
  );
}

run("next build", nextBin, ["build"]);
console.log("\n[build] Selesai.");
