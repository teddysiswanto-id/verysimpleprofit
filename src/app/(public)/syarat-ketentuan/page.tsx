import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { SITE } from "@/content/site";

export const metadata: Metadata = { title: "Syarat & Ketentuan", alternates: { canonical: "/syarat-ketentuan" } };

// Draf berdasarkan PRD §8. Mohon ditinjau oleh pihak yang memahami hukum sebelum diterbitkan.
export default function SyaratKetentuanPage() {
  return (
    <LegalPage title="Syarat & Ketentuan" updated="28 November 2026">
      <p>
        Dengan menggunakan situs {SITE.name} dan/atau membeli lisensi EA, Anda menyetujui syarat dan ketentuan berikut.
      </p>

      <h2>1. Layanan</h2>
      <ul>
        <li>Kami menyewakan lisensi Expert Advisor (EA) untuk MetaTrader 4/5 per bulan, yang dikunci ke nomor akun trading yang Anda daftarkan.</li>
        <li>Halaman copytrade hanya mengarahkan Anda ke platform copytrade broker. Kami tidak memungut biaya copytrade; fee diatur sepenuhnya oleh platform broker.</li>
        <li>Kami tidak mengelola dana Anda. Dana tetap berada di akun broker atas nama Anda.</li>
      </ul>

      <h2>2. Pembelian &amp; pembayaran</h2>
      <ul>
        <li>Pembayaran dilakukan lewat transfer bank sesuai nominal yang tertera, termasuk kode unik.</li>
        <li>Order yang tidak dibayar sebelum batas waktu akan otomatis kedaluwarsa.</li>
        <li><strong>Semua pembelian EA bersifat final dan tidak dapat di-refund</strong>, baik untuk akun Under IB maupun Non-IB.</li>
      </ul>

      <h2>3. Harga Under IB</h2>
      <ul>
        <li>Harga Under IB hanya berlaku untuk akun yang dibuka lewat link IB kami dan telah diverifikasi admin.</li>
        <li>Order Under IB diverifikasi terlebih dahulu sebelum instruksi pembayaran dikirim. Jika akun tidak terverifikasi, order ditolak dan Anda dapat order ulang dengan harga Non-IB.</li>
      </ul>

      <h2>4. Lisensi</h2>
      <ul>
        <li>Lisensi terikat ke nomor akun yang didaftarkan dan tidak dapat dipindahtangankan.</li>
        <li>Satu order menghasilkan satu file EA untuk seluruh akun dalam order tersebut. File hanya dapat diunduh oleh pemilik order selama lisensi aktif.</li>
        <li>Penambahan akun di tengah masa sewa dilakukan dengan order baru, dengan masa aktif tersendiri dan tanpa prorata.</li>
        <li>Perpanjangan yang dibayar sebelum masa aktif berakhir akan disambung dari tanggal berakhir sebelumnya.</li>
        <li>Setelah masa aktif berakhir, EA tidak lagi berjalan pada akun tersebut.</li>
      </ul>

      <h2>5. Ganti nomor akun</h2>
      <ul>
        <li>Ganti nomor akun hanya tersedia untuk order Under IB, selama lisensi aktif.</li>
        <li>Maksimal 1 kali per 90 hari untuk setiap akun dalam order. Akun pengganti harus under IB kami dan diverifikasi admin.</li>
        <li>Ganti akun tidak mengubah masa aktif lisensi.</li>
      </ul>

      <h2>6. Akun pantau</h2>
      <ul>
        <li>Akun pantau bersifat read-only (password investor) dan disediakan hanya untuk melihat kinerja.</li>
        <li>Password akun pantau dapat berubah sewaktu-waktu tanpa pemberitahuan. Silakan minta akses ulang bila diperlukan.</li>
      </ul>

      <h2>7. Risiko &amp; tanggung jawab</h2>
      <ul>
        <li>Trading Forex memiliki risiko tinggi. Keputusan memakai EA atau copytrade sepenuhnya tanggung jawab Anda.</li>
        <li>Kami tidak menjamin keuntungan. Hasil backtest dan kinerja masa lalu tidak menjamin hasil di masa depan.</li>
        <li>Kami tidak bertanggung jawab atas kerugian akibat kondisi pasar, gangguan broker, VPS, koneksi internet, atau pengaturan akun Anda.</li>
      </ul>

      <h2>8. Perubahan</h2>
      <p>Kami dapat memperbarui syarat ini sewaktu-waktu. Versi terbaru selalu tersedia di halaman ini.</p>
    </LegalPage>
  );
}
