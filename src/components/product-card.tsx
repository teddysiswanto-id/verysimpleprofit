import Link from "next/link";
import { formatRupiah } from "@/lib/domain/pricing";

interface CardProduct {
  type: "EA" | "COPYTRADE";
  name: string;
  slug: string;
  shortDesc: string;
  imageUrl: string | null;
  status: "ACTIVE" | "INACTIVE" | "COMING_SOON";
  platform: "MT4" | "MT5" | null;
  priceIb: number | null;
  priceNonIb: number | null;
  broker?: { name: string } | null;
}

export function productHref(p: { type: "EA" | "COPYTRADE"; slug: string }) {
  return p.type === "EA" ? `/produk/${p.slug}` : `/copytrade/${p.slug}`;
}

export function ProductCard({ p }: { p: CardProduct }) {
  const soon = p.status === "COMING_SOON";
  const isEa = p.type === "EA";
  return (
    <article className="card flex flex-col">
      <div className="relative mb-4 aspect-[16/9] overflow-hidden rounded-lg bg-gradient-to-br from-trust-bright to-trust">
        {p.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.imageUrl} alt="" className="size-full object-cover" loading="lazy" />
        ) : (
          <span className="absolute inset-0 grid place-items-center text-2xl font-bold text-white/90">
            {isEa ? p.platform ?? "EA" : "Copytrade"}
          </span>
        )}
        {soon && (
          <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold">Segera Hadir</span>
        )}
      </div>
      <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
        {isEa ? `EA Sewa · ${p.platform ?? ""}` : `Copytrade · ${p.broker?.name ?? ""}`}
      </p>
      <h3 className="mt-1 text-lg font-bold">{p.name}</h3>
      <p className="mt-2 flex-1 text-sm text-muted">{p.shortDesc}</p>
      <div className="mt-4">
        {isEa && p.priceIb != null && p.priceNonIb != null ? (
          <p className="text-sm">
            <span className="text-muted">Mulai </span>
            <span className="text-lg font-bold">{formatRupiah(Math.min(p.priceIb, p.priceNonIb))}</span>
            <span className="text-muted"> /akun/bulan</span>
          </p>
        ) : (
          <p className="text-sm text-muted">Tanpa biaya di website ini; fee diatur broker.</p>
        )}
      </div>
      <Link
        href={productHref(p)}
        className={`mt-4 ${soon ? "btn-outline" : "btn-primary"}`}
        aria-label={`Lihat ${p.name}`}
      >
        {soon ? "Lihat detail" : isEa ? "Lihat & sewa" : "Lihat cara follow"}
      </Link>
    </article>
  );
}
