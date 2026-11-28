import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { SITE } from "@/content/site";

export const metadata: Metadata = { title: "Kebijakan Privasi", alternates: { canonical: "/kebijakan-privasi" } };

// Draf. Mohon ditinjau (termasuk kesesuaian dengan UU Pelindungan Data Pribadi) sebelum diterbitkan.
export default function KebijakanPrivasiPage() {
  return (
    <LegalPage title="Kebijakan Privasi" updated="28 November 2026">
      <p>Kebijakan ini menjelaskan data apa yang dikumpulkan {SITE.name}, untuk apa, dan bagaimana kami menjaganya.</p>

      <h2>1. Data yang kami kumpulkan</h2>
      <ul>
        <li><strong>Dari akun Google</strong> saat Anda login: nama, alamat email, dan foto profil. Kami tidak menerima password Google Anda.</li>
        <li><strong>Yang Anda isi</strong>: nomor WhatsApp, nomor akun trading &amp; nama server broker, serta bukti transfer.</li>
        <li><strong>Data transaksi</strong>: riwayat order, pembayaran, lisensi, dan permintaan akses akun pantau.</li>
        <li><strong>Data teknis</strong>: cookie sesi login dan log server standar (mis. alamat IP) untuk keamanan.</li>
      </ul>

      <h2>2. Penggunaan data</h2>
      <ul>
        <li>Membuat dan mengelola akun member.</li>
        <li>Memproses order, memverifikasi pembayaran dan status IB, serta membuat file lisensi untuk nomor akun Anda.</li>
        <li>Mengirim email transaksi: instruksi bayar, status order, file siap, pengingat masa aktif, dan akses akun pantau.</li>
        <li>Menghubungi Anda lewat WhatsApp/email terkait order atau produk yang Anda minati.</li>
      </ul>

      <h2>3. Pihak ketiga</h2>
      <p>Data diproses oleh penyedia layanan yang membantu kami menjalankan situs:</p>
      <ul>
        <li>Google Firebase: autentikasi login.</li>
        <li>Neon: penyimpanan database.</li>
        <li>Cloudflare R2: penyimpanan file (bukti transfer, file EA, gambar).</li>
        <li>Hostinger: hosting situs dan pengiriman email.</li>
        <li>Broker terkait: verifikasi bahwa nomor akun Anda terdaftar di bawah IB kami.</li>
      </ul>
      <p>Kami tidak menjual data pribadi Anda.</p>

      <h2>4. Keamanan</h2>
      <ul>
        <li>Seluruh koneksi memakai HTTPS. Sesi login disimpan dalam cookie httpOnly.</li>
        <li>Bukti transfer dan file EA disimpan di penyimpanan privat dan hanya dapat diakses lewat link sementara oleh pihak yang berhak.</li>
      </ul>

      <h2>5. Penyimpanan &amp; hak Anda</h2>
      <ul>
        <li>Data disimpan selama akun Anda aktif dan selama diperlukan untuk keperluan administrasi/pembukuan.</li>
        <li>Anda dapat meminta salinan, perbaikan, atau penghapusan data pribadi dengan menghubungi kami. Penghapusan dapat membuat lisensi yang masih aktif tidak dapat dikelola.</li>
      </ul>

      <h2>6. Kontak</h2>
      <p>Pertanyaan tentang privasi dapat dikirim lewat kontak yang tertera di situs ini.</p>
    </LegalPage>
  );
}
