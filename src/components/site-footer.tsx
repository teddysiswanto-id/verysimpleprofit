import Link from "next/link";
import { RISK_DISCLAIMER, SITE } from "@/content/site";
import { BrandLogo } from "./brand-logo";

export function SiteFooter() {
  return (
    <footer className="bg-ink px-4 py-12 text-light sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <div className="flex flex-col justify-between gap-6 border-b border-slate-800 pb-6 md:flex-row md:items-start">
          <div>
            <Link href="/" className="text-xl"><BrandLogo dark /></Link>
            <p className="mt-2 text-sm text-subtle">{SITE.tagline}</p>
          </div>
          <div className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm text-subtle sm:grid-cols-3">
            <Link href="/#masalah" className="hover:text-white">Tantangan Trading</Link>
            <Link href="/#solusi" className="hover:text-white">EA &amp; Copytrade</Link>
            <Link href="/#keunggulan" className="hover:text-white">Keunggulan</Link>
            <Link href="/produk" className="hover:text-white">Produk</Link>
            <Link href="/member" className="hover:text-white">Member Area</Link>
            <Link href="/syarat-ketentuan" className="hover:text-white">Syarat &amp; Ketentuan</Link>
            <Link href="/kebijakan-privasi" className="hover:text-white">Kebijakan Privasi</Link>
            <Link href="/disclaimer" className="hover:text-white">Disclaimer Risiko</Link>
          </div>
        </div>
        <p className="text-xs leading-relaxed text-subtle">
          <strong>Peringatan Risiko:</strong> {RISK_DISCLAIMER}
        </p>
        <p className="text-xs text-subtle">© {new Date().getFullYear()} {SITE.name}. Seluruh Hak Cipta Dilindungi.</p>
      </div>
    </footer>
  );
}
