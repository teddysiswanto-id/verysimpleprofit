/**
 * Menjalankan Prisma CLI setelah env database disiapkan.
 * Dipakai oleh postinstall: `node scripts/prisma.mjs generate`.
 */
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { prepareDbEnv } from "./prisma-env.mjs";

const require = createRequire(import.meta.url);
prepareDbEnv();

const res = spawnSync(process.execPath, [require.resolve("prisma/build/index.js"), ...process.argv.slice(2)], {
  stdio: "inherit",
  env: process.env,
});
process.exit(res.status ?? 1);
