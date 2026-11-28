/**
 * Template email bawaan. Admin bisa menimpa subjek & isi lewat tabel `email_templates`.
 * Placeholder: {{nama}}, {{order}}, {{produk}}, {{total}}, {{batas}}, {{rekening}}, {{alasan}},
 * {{tanggal_berakhir}}, {{link}}, {{akun}}, {{server}}, {{password}}, {{platform}}.
 */
export const DEFAULT_TEMPLATES = {
  order_created: {
    subject: "Instruksi pembayaran order {{order}}",
    body: `Halo {{nama}},

Terima kasih, order {{order}} untuk {{produk}} sudah kami terima.

Silakan transfer TEPAT sebesar {{total}} (sudah termasuk kode unik) ke:
{{rekening}}

Batas waktu pembayaran: {{batas}}.
Setelah transfer, unggah bukti pembayaran di: {{link}}`,
  },
  order_ib_check: {
    subject: "Order {{order}} sedang diverifikasi status IB",
    body: `Halo {{nama}},

Order {{order}} untuk {{produk}} memakai harga Under IB. Kami sedang memverifikasi bahwa akun Anda terdaftar di bawah IB kami.
Instruksi pembayaran akan dikirim setelah verifikasi selesai (jam kerja).

Detail order: {{link}}`,
  },
  ib_check_admin: {
    subject: "[Admin] Verifikasi IB order {{order}}",
    body: `{{nama}} membuat order {{order}} ({{produk}}) dengan harga Under IB.
Akun: {{akun}}

Verifikasi status IB di: {{link}}`,
  },
  ib_rejected: {
    subject: "Order {{order}}: akun belum terverifikasi IB",
    body: `Halo {{nama}},

Maaf, akun pada order {{order}} belum terdaftar di bawah IB kami.
Alasan: {{alasan}}

Silakan buka akun lewat link IB kami lalu order ulang, atau order dengan harga Non-IB: {{link}}`,
  },
  proof_uploaded_admin: {
    subject: "[Admin] Bukti transfer order {{order}}",
    body: `Bukti transfer untuk order {{order}} ({{produk}}, {{total}}) dari {{nama}} sudah diunggah.

Verifikasi di: {{link}}`,
  },
  payment_approved: {
    subject: "Pembayaran order {{order}} disetujui",
    body: `Halo {{nama}},

Pembayaran order {{order}} sudah kami terima. File EA sedang kami siapkan dan akan siap diunduh maksimal 24 jam.

Pantau status di: {{link}}`,
  },
  payment_rejected: {
    subject: "Pembayaran order {{order}} ditolak",
    body: `Halo {{nama}},

Pembayaran order {{order}} tidak dapat kami verifikasi.
Alasan: {{alasan}}

Detail: {{link}}`,
  },
  file_ready: {
    subject: "File EA order {{order}} siap diunduh",
    body: `Halo {{nama}},

File EA untuk order {{order}} ({{produk}}) sudah siap. Lisensi berlaku sampai {{tanggal_berakhir}}.

Unduh di member area: {{link}}`,
  },
  swap_requested_admin: {
    subject: "[Admin] Pengajuan ganti akun order {{order}}",
    body: `{{nama}} mengajukan ganti akun pada order {{order}}: {{akun}}.

Tinjau di: {{link}}`,
  },
  swap_approved: {
    subject: "Ganti akun order {{order}} disetujui",
    body: `Halo {{nama}},

Pengajuan ganti akun ({{akun}}) disetujui. File EA baru akan segera tersedia di member area: {{link}}`,
  },
  swap_rejected: {
    subject: "Ganti akun order {{order}} ditolak",
    body: `Halo {{nama}},

Pengajuan ganti akun ({{akun}}) ditolak.
Alasan: {{alasan}}

Detail: {{link}}`,
  },
  license_h7: {
    subject: "Lisensi {{produk}} berakhir 7 hari lagi",
    body: `Halo {{nama}},

Lisensi order {{order}} ({{produk}}) berakhir pada {{tanggal_berakhir}}.
Perpanjang sekarang agar EA tetap berjalan tanpa jeda: {{link}}`,
  },
  license_h1: {
    subject: "Lisensi {{produk}} berakhir besok",
    body: `Halo {{nama}},

Lisensi order {{order}} ({{produk}}) berakhir besok, {{tanggal_berakhir}}.
Perpanjang di: {{link}}`,
  },
  license_ended: {
    subject: "Lisensi {{produk}} telah berakhir",
    body: `Halo {{nama}},

Lisensi order {{order}} ({{produk}}) berakhir pada {{tanggal_berakhir}}. EA tidak lagi berjalan pada akun tersebut.
Perpanjang kapan saja di: {{link}}`,
  },
  monitor_access: {
    subject: "Akses akun pantau {{produk}}",
    body: `Halo {{nama}},

Berikut akses akun pantau (read-only) untuk {{produk}}:
Platform: {{platform}}
Nomor akun: {{akun}}
Server: {{server}}
Password investor: {{password}}

Password diganti secara berkala. Jika tidak bisa login, silakan minta akses lagi di: {{link}}`,
  },
} as const;

export type TemplateKey = keyof typeof DEFAULT_TEMPLATES;

export function render(text: string, vars: Record<string, string | number | undefined>): string {
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k: string) => String(vars[k] ?? ""));
}
