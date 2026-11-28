import Link from "next/link";
import { BrandLogo } from "./brand-logo";

const NAV = [
  { href: "/#masalah", label: "Tantangan Trading" },
  { href: "/#solusi", label: "EA & Copytrade" },
  { href: "/#keunggulan", label: "Mengapa Kami?" },
  { href: "/produk", label: "Produk" },
  // { href: "/blog", label: "Artikel" }, // aktifkan di M12 (CMS artikel)
];

// Header statis (tanpa cek login) agar halaman publik bisa di-cache.
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur-sm">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="whitespace-nowrap text-base sm:text-xl" aria-label="Beranda VerySimpleProfit.com">
          <BrandLogo />
        </Link>
        <nav className="hidden items-center gap-7 text-sm font-medium text-muted lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="transition-colors hover:text-trust">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/member" className="hidden px-2 text-sm font-semibold text-trust hover:underline sm:inline">
            Masuk
          </Link>
          <Link href="/produk" className="btn-primary whitespace-nowrap px-3 py-2.5 text-xs shadow-sm sm:px-4 sm:text-sm">
            <span className="sm:hidden">Mulai</span>
            <span className="hidden sm:inline">Mulai Sekarang</span>
          </Link>
          <details className="relative lg:hidden">
            <summary className="btn-outline list-none px-3 py-2.5" aria-label="Menu">
              <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </summary>
            <nav className="absolute right-0 mt-2 w-52 rounded-lg border border-line bg-white p-2 shadow-lg">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className="block rounded px-3 py-2 text-sm hover:bg-surface">
                  {n.label}
                </Link>
              ))}
              <Link href="/member" className="block rounded px-3 py-2 text-sm font-semibold text-trust hover:bg-surface">
                Masuk / Member Area
              </Link>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
