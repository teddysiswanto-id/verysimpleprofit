/**
 * Teks situs (sales letter VerySimpleProfit.com). Ubah di sini lalu deploy ulang.
 * Testimoni, hasil backtest/live, FAQ, dan produk dikelola dari panel admin.
 *
 * Kepatuhan (PRD §8): hindari klaim "pasti profit" / "tanpa risiko".
 */
export const SITE = {
  name: "VerySimpleProfit.com",
  brandA: "VerySimple",
  brandB: "Profit",
  brandC: ".com",
  tagline: "Solusi Trading Otomatis Tanpa Ribet",
};

export const LANDING = {
  hero: {
    badge: "Sistem Otomatisasi Trading 24 Jam • Very Simple Profit",
    titleA: "Meraih Profit dari Trading Tidak Harus Rumit. Kenalkan: ",
    titleB: "Very Simple Profit.",
    lead: "Biarkan sistem otomatis dari VerySimpleProfit.com bekerja 24 jam untuk Anda, bahkan saat Anda sibuk bekerja atau sedang tidur.",
    sub: "Di Very Simple Profit, kami percaya bahwa siapa pun berhak mendapatkan potensi keuntungan dari pasar finansial tanpa harus pusing mempelajari ratusan indikator atau menghabiskan waktu berjam-jam memelototi grafik setiap hari.",
    ctaPrimary: "Pilih Solusi Trading Anda",
    ctaSecondary: "Tanya Tim Kami",
    note: "Tim Very Simple Profit siap membantu Anda memilih opsi EA atau Copytrade yang paling sesuai dengan kebutuhan Anda.",
  },
  problems: {
    title: "Banyak Orang Tertarik dengan Potensi Penghasilan dari Dunia Trading, Namun Terpaksa Mundur...",
    intro: "Kenyataan di lapangan sering kali membuat siapa saja berhenti di tengah jalan sebelum sempat merasakan hasilnya:",
    items: [
      {
        icon: "chart",
        title: "Terlalu Rumit untuk Dipelajari",
        text: "Ratusan istilah teknikal, pola grafik, dan berita ekonomi yang memusingkan membuat pemula kewalahan.",
      },
      {
        icon: "clock",
        title: "Tidak Punya Waktu",
        text: "Kesibukan pekerjaan utama atau bisnis membuat Anda tidak sempat memantau pergerakan harga setiap saat.",
      },
      {
        icon: "bolt",
        title: "Kalah oleh Emosi",
        text: "Sering kali keputusan trading berujung rugi bukan karena strateginya salah, melainkan karena rasa panik, serakah, atau ragu-ragu saat mengambil keputusan.",
      },
    ],
    transition:
      "Itulah alasan Very Simple Profit hadir: untuk memangkas semua kerumitan tersebut dan menggantinya dengan sistem yang bekerja disiplin tanpa emosi.",
  },
  solution: {
    eyebrow: "Solusi Praktis & Siap Pakai",
    title: "Pilih Satu dari Dua Cara Termudah untuk Memulai",
    intro:
      "Sesuai dengan nama kami, VerySimpleProfit.com menghadirkan solusi otomatisasi trading yang sangat sederhana dan siap pakai. Anda tidak perlu mengubah rutinitas harian Anda.",
    ea: {
      badge: "Opsi 1 • Pasang Sendiri",
      title: "Expert Advisor (EA): Kendali Penuh di Tangan Anda",
      text: "Sewa file sistem trading otomatis siap pakai dari Very Simple Profit yang bisa langsung Anda pasang di akun MetaTrader Anda sendiri. Anda memegang kendali penuh atas modal dan pengaturan akun, sementara robot kami yang bertugas mencari peluang dan mengeksekusi transaksi secara otomatis.",
      points: [
        "File EA siap pasang langsung di akun trading Anda",
        "Kendali penuh atas modal & pengaturan risiko pribadi",
        "Robot bekerja 24 jam mencari dan mengeksekusi peluang",
      ],
      cta: "Pilih Paket Expert Advisor (EA)",
    },
    copytrade: {
      ribbon: "Paling Praktis",
      badge: "Opsi 2 • Terima Beres",
      title: "Layanan Copytrade: Terima Beres Tanpa Ribet",
      text: "Tidak ingin repot mengurus instalasi atau pengaturan teknis sama sekali? Buka akun lewat link kami, lalu follow strategi Very Simple Profit di platform copytrade broker. Setiap transaksi sistem utama kami tersalin otomatis ke akun Anda secara real-time.",
      points: [
        "Tanpa perlu instalasi file atau pengaturan teknis rumit",
        "Transaksi tersalin otomatis ke akun Anda secara real-time",
        "Dana tetap berada di akun broker Anda sendiri",
      ],
      cta: "Gabung Layanan Copytrade",
    },
  },
  advantages: {
    title: "Mengapa Memilih Very Simple Profit?",
    intro: "Empat alasan utama mengapa sistem kami menjadi pilihan tepat untuk menemani kesibukan Anda:",
    items: [
      { title: "Simpel Sesuai Namanya", text: "Dirancang agar mudah digunakan siapa saja, bahkan jika Anda belum memiliki pengalaman trading sama sekali." },
      { title: "Bebas Stres & Emosi", text: "Sistem bekerja murni berdasarkan algoritma terukur, bebas dari rasa takut atau serakah." },
      { title: "Hemat Waktu", text: "Tetap fokus pada pekerjaan utama, keluarga, atau hobi Anda sementara akun Anda tetap produktif mencari peluang." },
      { title: "Transparan", text: "Dana sepenuhnya berada di akun broker Anda sendiri. Anda bebas memantau perkembangan akun kapan saja." },
    ],
  },
  steps: [
    { title: "Masuk", text: "Login dengan akun Google." },
    { title: "Pilih produk", text: "Pilih EA dan durasi sewa, atau ikuti copytrade." },
    { title: "Transfer", text: "Bayar lewat transfer bank lalu unggah bukti." },
    { title: "Unduh / Follow", text: "Unduh file EA dari member area, atau follow strategi di broker." },
  ],
  monitor: {
    title: "Pantau Sendiri Hasilnya Secara Langsung",
    text: "Kami menyediakan akun pantau (read-only) untuk setiap EA. Login ke MetaTrader dengan password investor dan lihat setiap transaksi secara real-time sebelum Anda memutuskan.",
  },
  closing: {
    lead: "Jangan biarkan kesibukan atau kurangnya waktu belajar menghalangi Anda untuk memiliki sumber penghasilan tambahan dari pasar finansial. Jadikan perjalanan trading Anda jauh lebih sederhana bersama Very Simple Profit.",
    title: "Siap Membiarkan Sistem Bekerja untuk Anda?",
    cta: "Mulai Sekarang di VerySimpleProfit.com",
    note: "Tim Very Simple Profit siap membantu Anda memilih opsi EA atau Copytrade yang paling sesuai dengan kebutuhan Anda.",
  },
};

export const RISK_DISCLAIMER =
  "Perdagangan di pasar finansial memiliki tingkat risiko tinggi dan modal Anda bisa hilang sebagian atau seluruhnya. Hasil backtest dan performa masa lalu tidak menjamin hasil di masa mendatang. EA dan copytrade adalah alat bantu, bukan janji keuntungan. Pastikan Anda menggunakan modal yang sesuai dengan profil risiko Anda. Seluruh dana sepenuhnya dikelola pada akun broker pribadi masing-masing pengguna.";
