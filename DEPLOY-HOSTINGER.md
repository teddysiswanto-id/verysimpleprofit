# Panduan Deploy ke Hostinger Business

Stack: Next.js 16 (Node.js 24) di Hostinger · PostgreSQL di Neon · file di Cloudflare R2 · login Google lewat Firebase.

Urutan pengerjaan: siapkan 4 layanan (langkah 1–4), lalu deploy aplikasi (langkah 5–8).

---

## 1. Neon (PostgreSQL)

1. Daftar di neon.tech → **Create project**. Region: **AWS Asia Pacific (Singapore)**. Versi PostgreSQL: 16 atau lebih baru.
2. Buka **Connection Details**:
   - Aktifkan **Connection pooling** → salin sebagai `DATABASE_URL`.
   - Nonaktifkan pooling → salin sebagai `DIRECT_URL` (dipakai untuk migrasi).
3. (Disarankan) Buat **branch** `dev` untuk development di komputer, supaya data produksi tidak tersentuh.

## 2. Cloudflare R2 (file)

1. Cloudflare Dashboard → **R2** → **Create bucket**:
   - `ea-private`: file EA & bukti transfer. **Jangan** dibuat publik.
   - `ea-public`: gambar produk, testimoni, artikel. Buka **Settings → Public access → Custom domain**, isi `media.domainanda.com` (domain harus dikelola Cloudflare), atau aktifkan **r2.dev subdomain**.
2. **R2 → Manage API tokens → Create API token**, izin **Object Read & Write** untuk kedua bucket. Salin:
   - Access Key ID → `R2_ACCESS_KEY_ID`
   - Secret Access Key → `R2_SECRET_ACCESS_KEY`
   - Account ID (terlihat di halaman R2) → `R2_ACCOUNT_ID`
3. `R2_PUBLIC_URL` = URL publik bucket `ea-public`, mis. `https://media.domainanda.com`.

## 3. Firebase (login Google)

1. console.firebase.google.com → **Add project**.
2. **Build → Authentication → Get started → Sign-in method → Google → Enable**.
3. **Authentication → Settings → Authorized domains** → tambahkan `domainanda.com` (dan `www.domainanda.com` bila dipakai).
4. **Project settings → General → Your apps → Web (`</>`)** → daftarkan app, salin:
   - `apiKey` → `NEXT_PUBLIC_FIREBASE_API_KEY`
   - `authDomain` → `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
   - `projectId` → `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
5. **Project settings → Service accounts → Generate new private key**. Isi seluruh JSON-nya ke `FIREBASE_SERVICE_ACCOUNT_JSON`. Jika form hPanel menolak karakter baris baru, ubah dulu ke base64:
   ```powershell
   [Convert]::ToBase64String([IO.File]::ReadAllBytes("service-account.json"))
   ```
6. Simpan file service account di tempat aman dan jangan diupload ke mana pun.

## 4. Email (Hostinger)

hPanel → **Emails** → buat akun `noreply@domainanda.com`. Isi `SMTP_USER` dengan alamat ini dan `SMTP_PASS` dengan password-nya. `SMTP_HOST=smtp.hostinger.com`, `SMTP_PORT=465`.

## 5. Buat Node.js Web App di hPanel

1. hPanel → **Websites → Add website → Node.js Apps** (atau **Deploy Web App**).
2. Sumber: **Upload files** (zip proyek ini) atau **Import Git repository** (GitHub).
   - Zip **tidak** boleh berisi `node_modules`, `.next`, atau `.env`.
3. Pengaturan build:
   | Kolom | Isi |
   | --- | --- |
   | Framework | Next.js |
   | Node.js version | 24.x |
   | Root directory | `/` (folder berisi `package.json`) |
   | Install command | `npm install` |
   | Build command | `npm run build` |
   | Start command | `npm start` |
4. **Environment variables**: isi semua variabel dari `.env.example`, dengan nilai produksi:
   - `APP_URL=https://domainanda.com`
   - `ADMIN_EMAIL` = email Google Anda (login pertama dengan email ini menjadi admin)
   - `ENCRYPTION_KEY` dan `CRON_SECRET`: string acak panjang. Buat dengan:
     ```powershell
     -join ((48..57)+(65..90)+(97..122) | Get-Random -Count 48 | ForEach-Object {[char]$_})
     ```
   - `ENCRYPTION_KEY` **jangan pernah diganti** setelah ada data, karena password akun pantau dienkripsi dengan kunci ini.
5. Klik **Deploy**. Build (`scripts/build.mjs`) otomatis menjalankan `prisma migrate deploy`, sehingga tabel dibuat di Neon.
   - **Environment variables harus diisi SEBELUM deploy.** Jika `DATABASE_URL` belum ada, build tetap selesai tetapi migrasi dilewati (lihat peringatan di log build). Isi variabelnya lalu klik **Redeploy**.
   - `DIRECT_URL` boleh dikosongkan: otomatis memakai `DATABASE_URL` tanpa `-pooler`.
   - Error lama `Prisma schema validation - (get-config wasm)` berarti `DATABASE_URL`/`DIRECT_URL` tidak tersedia saat build. Versi ini sudah menanganinya.

## 6. Cek deploy

- Buka `https://domainanda.com/api/health`. Hasil yang benar: `{"ok":true,"db":"ok",...}`
- Buka `https://domainanda.com/masuk`, login dengan `ADMIN_EMAIL`, lalu isi nomor WhatsApp.

## 7. Data awal (sekali saja)

Isi broker, produk contoh, FAQ, dan kategori. Jalankan dari komputer Anda, dengan `DATABASE_URL`/`DIRECT_URL` produksi di file `.env`:

```powershell
npm run db:seed
```

Setelah itu, ganti link IB, harga, dan teks contoh dari panel admin.

## 8. Cron Jobs

hPanel → **Advanced → Cron Jobs** → tambahkan 2 job (ganti `<CRON_SECRET>` dan domain):

| Jadwal | Perintah |
| --- | --- |
| Setiap 5 menit (`*/5 * * * *`) | `curl -s -H "x-cron-secret: <CRON_SECRET>" https://domainanda.com/api/cron/frequent` |
| Setiap hari 00:05 WIB | `curl -s -H "x-cron-secret: <CRON_SECRET>" https://domainanda.com/api/cron/daily` |

Zona waktu cron hPanel biasanya **UTC**. Jika begitu, 00:05 WIB = `5 17 * * *`.

Cek apakah cron berjalan: tabel `cron_runs` di Neon (atau dashboard admin, setelah tersedia).

---

## Update aplikasi

- **Lewat GitHub:** push ke branch utama, lalu klik **Redeploy** di hPanel (atau aktifkan auto-deploy).
- **Lewat zip:** upload zip baru di hPanel lalu deploy ulang.

Migrasi database baru ikut berjalan otomatis saat build.

## Backup

- **Database:** fitur *Restore / branching* di Neon. Untuk cadangan tambahan, ekspor berkala:
  `pg_dump "$DIRECT_URL" > backup.sql`
- **File:** R2 tidak terhapus saat redeploy. Untuk cadangan, salin isi bucket secara berkala (mis. `rclone`).

## Masalah umum

| Gejala | Penyebab | Solusi |
| --- | --- | --- |
| Build gagal "out of memory" | Batas RAM paket | Coba deploy ulang. Jika tetap gagal, hubungi support Hostinger untuk batas memori build. |
| `/api/health` → `db: error` | `DATABASE_URL` salah, atau project Neon sedang tidur | Cek connection string. Neon akan bangun otomatis pada request berikutnya. |
| Login Google: `auth/unauthorized-domain` | Domain belum didaftarkan di Firebase | Lihat langkah 3.3 |
| Email tidak terkirim | SMTP salah | Cek `SMTP_*`. Email gagal dicoba ulang otomatis oleh cron (lihat tabel `email_outbox`). |
| Halaman pertama lambat setelah sepi | Hostinger menidurkan aplikasi saat tidak ada trafik | Normal. Cron 5 menit membantu menjaga aplikasi tetap aktif. |
