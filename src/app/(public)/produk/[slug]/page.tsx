import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { PerformanceCard } from "@/components/performance-card";
import { RichText } from "@/components/rich-text";
import { RiskDisclaimer } from "@/components/risk-disclaimer";
import { calculatePrice, formatRupiah } from "@/lib/domain/pricing";
import { getProductBySlug, getProductSlugs } from "@/lib/queries/public";

export const revalidate = 300;

export async function generateStaticParams() {
  const rows = await getProductSlugs("EA");
  return rows.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata(props: PageProps<"/produk/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const p = await getProductBySlug(slug);
  if (!p) return {};
  return {
    title: `${p.name}: Sewa EA ${p.platform ?? ""}`.trim(),
    description: p.shortDesc,
    alternates: { canonical: `/produk/${p.slug}` },
    openGraph: { title: p.name, description: p.shortDesc, images: p.imageUrl ? [p.imageUrl] : undefined },
  };
}

export default async function ProdukDetailPage(props: PageProps<"/produk/[slug]">) {
  const { slug } = await props.params;
  const p = await getProductBySlug(slug);
  if (!p) notFound();
  if (p.type === "COPYTRADE") permanentRedirect(`/copytrade/${p.slug}`);

  const soon = p.status === "COMING_SOON";
  const priceIb = p.priceIb ?? 0;
  const priceNonIb = p.priceNonIb ?? 0;
  const durations = p.durations.length ? p.durations : [{ id: "1", months: 1, discountPercent: 0 }];
  const total = (ibStatus: "UNDER_IB" | "NON_IB", months: number, discountPercent: number) =>
    calculatePrice({ priceIb, priceNonIb, ibStatus, months, accounts: 1, discountPercent }).subtotal;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.shortDesc,
    image: p.imageUrl ?? undefined,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "IDR",
      lowPrice: Math.min(priceIb, priceNonIb),
      highPrice: Math.max(priceIb, priceNonIb),
      availability: soon ? "https://schema.org/PreOrder" : "https://schema.org/InStock",
    },
  };

  return (
    <div className="container-page py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <nav className="text-sm text-muted">
        <Link href="/produk" className="hover:underline">Produk</Link> / <span>{p.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_380px]">
        {/* Kolom kiri: deskripsi */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">EA Sewa · {p.platform}</p>
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">{p.name}</h1>
          <p className="mt-3 text-lg text-slate-600">{p.shortDesc}</p>

          {p.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.imageUrl} alt={p.name} className="mt-6 w-full rounded-xl border border-slate-200" />
          )}

          <RichText text={p.body} className="mt-6" />

          <dl className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="card">
              <dt className="text-xs text-muted">Platform</dt>
              <dd className="mt-1 font-semibold">{p.platform === "MT5" ? "MetaTrader 5" : "MetaTrader 4"}</dd>
            </div>
            {p.minCapital != null && (
              <div className="card">
                <dt className="text-xs text-muted">Modal minimal disarankan</dt>
                <dd className="mt-1 font-semibold">{formatRupiah(p.minCapital)}</dd>
              </div>
            )}
            {p.brokers.length > 0 && (
              <div className="card sm:col-span-2">
                <dt className="text-xs text-muted">Broker yang disarankan</dt>
                <dd className="mt-2 flex flex-wrap gap-2">
                  {p.brokers.map(({ broker }) => (
                    <a
                      key={broker.id}
                      href={broker.ibLink}
                      target="_blank"
                      rel="noopener sponsored"
                      className="rounded-full border border-slate-300 px-3 py-1 text-sm font-medium hover:bg-slate-50"
                    >
                      Buka akun {broker.name} ↗
                    </a>
                  ))}
                </dd>
                <p className="mt-2 text-xs text-muted">Buka akun lewat link di atas agar berhak atas harga Under IB.</p>
              </div>
            )}
          </dl>

          {p.results.length > 0 && (
            <section className="mt-12">
              <h2 className="text-xl font-bold">Hasil kinerja</h2>
              <div className="mt-5 grid gap-4">
                {p.results.map((r) => (
                  <PerformanceCard key={r.id} r={r} />
                ))}
              </div>
            </section>
          )}

          {p.monitorAccount && (
            <section id="pantau" className="mt-12 scroll-mt-20 rounded-xl bg-ink p-6 text-white">
              <h2 className="text-xl font-bold">Pantau sendiri hasilnya secara langsung</h2>
              <p className="mt-2 text-sm text-slate-300">
                Dapatkan akses akun pantau (read-only, password investor) untuk melihat setiap transaksi EA ini secara real-time.
              </p>
              <Link href={`/member/pantau?produk=${p.slug}`} className="btn mt-4 bg-white text-ink hover:bg-slate-100">
                Minta Akses Pantau
              </Link>
            </section>
          )}
        </div>

        {/* Kolom kanan: harga & tombol order */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <div className="card">
            <h2 className="font-bold">Harga sewa per akun</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-muted">
                    <th className="pb-2 font-medium">Durasi</th>
                    <th className="pb-2 text-right font-medium">Under IB</th>
                    <th className="pb-2 text-right font-medium">Non-IB</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {durations.map((d) => (
                    <tr key={d.id}>
                      <td className="py-2">
                        {d.months} bulan
                        {d.discountPercent > 0 && (
                          <span className="ml-1 rounded bg-brand-100 px-1.5 py-0.5 text-[10px] font-bold text-brand-700">-{d.discountPercent}%</span>
                        )}
                      </td>
                      <td className="py-2 text-right font-semibold tabular-nums">{formatRupiah(total("UNDER_IB", d.months, d.discountPercent))}</td>
                      <td className="py-2 text-right tabular-nums">{formatRupiah(total("NON_IB", d.months, d.discountPercent))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-muted">
              Harga Under IB berlaku untuk akun yang dibuka lewat link IB kami, setelah diverifikasi admin. Total = harga × jumlah akun.
            </p>
            {soon ? (
              <button type="button" disabled className="btn-primary mt-5 w-full">Segera Hadir</button>
            ) : (
              <Link href={`/order/${p.slug}`} className="btn-primary mt-5 w-full py-3 text-base">
                Sewa sekarang
              </Link>
            )}
            <ul className="mt-5 space-y-1.5 text-xs text-muted">
              <li>• Lisensi dikunci ke nomor akun yang didaftarkan</li>
              <li>• Bayar via transfer bank, file dikirim maks. 24 jam setelah pembayaran disetujui</li>
              <li>• Semua pembelian final, tanpa refund</li>
            </ul>
          </div>
          <RiskDisclaimer className="mt-4" />
        </aside>
      </div>
    </div>
  );
}
