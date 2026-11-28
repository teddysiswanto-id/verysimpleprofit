import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container-page flex min-h-dvh flex-col items-center justify-center py-16 text-center">
      <p className="text-sm font-semibold text-brand-700">404</p>
      <h1 className="mt-2 text-2xl font-bold">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-muted">Halaman yang Anda cari tidak ada atau sudah dipindahkan.</p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className="btn-primary">Beranda</Link>
        <Link href="/produk" className="btn-outline">Lihat produk</Link>
      </div>
    </main>
  );
}
