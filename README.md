# Web EA & Copytrade

Penyewaan EA MT4/MT5 per bulan + halaman copytrade broker + artikel.
Spesifikasi: `../PRD Web Penjualan EA & Copytrade.md` · Rencana teknis: `../Perencanaan Teknis Web App EA & Copytrade.md`

## Stack

Next.js 16 (React 19, Node.js 24) · TypeScript · Tailwind CSS 4 · Prisma 6 + PostgreSQL (Neon) · Firebase Auth (Google) · Cloudflare R2 · Nodemailer (SMTP Hostinger)

## Menjalankan di komputer

```powershell
copy .env.example .env      # lalu isi nilainya (pakai branch Neon "dev")
npm install
npm run db:migrate
npm run db:seed
npm run dev                 # http://localhost:3000
```

Perintah lain:

| Perintah | Fungsi |
| --- | --- |
| `npm test` | Unit test aturan bisnis |
| `npm run typecheck` | Cek tipe TypeScript |
| `npm run build:app` | Build tanpa migrasi (cek build lokal) |
| `npm run db:studio` | Lihat isi database |

## Struktur

```
src/
  app/                 halaman & API (App Router)
    api/auth/session   login/logout (Firebase ID token → session cookie)
    api/cron/[job]     dipanggil Cron Jobs hPanel
    api/health         cek aplikasi + database
  lib/
    domain/            aturan bisnis murni (harga, tanggal, status, ganti akun) + diuji
    auth/              sesi & guard role
    firebase/          SDK client & admin
    email/             template & pengiriman (dengan outbox)
    storage.ts         Cloudflare R2 (upload, presigned URL)
    jobs.ts            pekerjaan terjadwal
    crypto.ts          enkripsi password akun pantau
  proxy.ts             redirect cepat ke /masuk untuk halaman terlindungi
prisma/
  schema.prisma        skema database
  migrations/          SQL migrasi (termasuk index parsial)
  seed.ts              data awal
tests/                 unit test (Vitest)
```

## Progres

- [x] M1 Fondasi: proyek, skema database, aturan bisnis + test, modul auth/storage/email/cron, panduan deploy
- [x] M2 Auth (dasar): login Google, sesi, lengkapi WhatsApp, redirect kembali
- [x] M3 Halaman publik: landing sales letter, katalog, produk EA, copytrade + form "sudah follow", halaman legal, sitemap, robots
  - Teks landing ada di `src/content/site.ts`; testimoni, hasil, FAQ, produk dari database
  - Tombol "Sewa sekarang" menuju `/order/[slug]` (dibuat di M4)
- [x] M4 Order & pembayaran: form multi-akun + ringkasan, verifikasi IB sebelum bayar, kode unik, instruksi transfer, upload bukti, email member & admin, daftar/detail pesanan
- [x] M5 Panel admin dasar (`/admin`): dashboard, pesanan (verifikasi IB, verifikasi bayar, ringkasan siap salin, bukti transfer), produk, broker & akun IB, testimoni, hasil backtest/live, FAQ, pengaturan rekening
- [x] M6 Lisensi & unduh: admin unggah file (.ex4/.ex5) → aktivasi & tanggal berakhir otomatis, versi & arsip file, unduh lewat link R2 10 menit, halaman Lisensi EA saya
- Tahap 1 (MVP jualan) selesai
- [ ] M7–M11 Tahap 2 (member area, perpanjangan, ganti akun, akun pantau, pengingat)
- [ ] M12–M14 Tahap 3 (CMS artikel, SEO, rilis)

Deploy: lihat [DEPLOY-HOSTINGER.md](DEPLOY-HOSTINGER.md).
