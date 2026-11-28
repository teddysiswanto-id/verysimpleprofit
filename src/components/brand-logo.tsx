import { SITE } from "@/content/site";

/** Logo teks: VerySimple(navy) Profit(hijau) .com(navy). `dark` untuk latar gelap. */
export function BrandLogo({ dark = false, className = "" }: { dark?: boolean; className?: string }) {
  return (
    <span className={`font-extrabold tracking-tight ${dark ? "text-white" : "text-trust"} ${className}`}>
      {SITE.brandA}
      <span className={dark ? "text-brand-500" : "text-brand-600"}>{SITE.brandB}</span>
      {SITE.brandC}
    </span>
  );
}
