import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { PerformanceCard } from "@/components/performance-card";
import { RichText } from "@/components/rich-text";
import { RiskDisclaimer } from "@/components/risk-disclaimer";
import { getProductBySlug, getProductSlugs } from "@/lib/queries/public";
import { FollowForm } from "./follow-form";

export const revalidate = 300;

export async function generateStaticParams() {
  const rows = await getProductSlugs("COPYTRADE");
  return rows.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata(props: PageProps<"/copytrade/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const p = await getProductBySlug(slug);
  if (!p) return {};
  return {
    title: `${p.name}: Ikuti Strategi Kami`,
    description: p.shortDesc,
    alternates: { canonical: `/copytrade/${p.slug}` },
    openGraph: { title: p.name, description: p.shortDesc, images: p.imageUrl ? [p.imageUrl] : undefined },
  };
}

export default async function CopytradePage(props: PageProps<"/copytrade/[slug]">) {
  const { slug } = await props.params;
  const p = await getProductBySlug(slug);
  if (!p) notFound();
  if (p.type === "EA") permanentRedirect(`/produk/${p.slug}`);

  const soon = p.status === "COMING_SOON";
  const broker = p.broker;
  const steps = (p.instructions ?? "").split("\n").map((s) => s.replace(/^\s*\d+[.)]\s*/, "").trim()).filter(Boolean);

  return (
    <div className="container-page py-10">
      <nav className="text-sm text-muted">
        <Link href="/produk" className="hover:underline">Produk</Link> / <span>{p.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">Copytrade · {broker?.name}</p>
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">{p.name}</h1>
          <p className="mt-3 text-lg text-slate-600">{p.shortDesc}</p>

          {/* 1. Strategi & kinerja */}
          <RichText text={p.body} className="mt-6" />
          {p.results.length > 0 && (
            <div className="mt-8 grid gap-4">
              {p.results.map((r) => (
                <PerformanceCard key={r.id} r={r} />
              ))}
            </div>
          )}

          {/* 2. Langkah */}
          <section className="mt-12">
            <h2 className="text-xl font-bold">Cara mengikuti</h2>
            <ol className="mt-5 space-y-4">
              <Step n={1} title={`Buka akun ${broker?.name ?? "broker"} lewat link IB kami`}>
                Akun yang dibuka lewat link ini tercatat di bawah IB kami, sehingga Anda juga berhak atas harga Under IB saat menyewa EA.
                {broker && !soon && (
                  <a href={broker.ibLink} target="_blank" rel="noopener sponsored" className="btn-primary mt-3 w-full sm:w-auto">
                    Buka akun {broker.name} ↗
                  </a>
                )}
              </Step>
              <Step n={2} title="Follow strategi kami">
                Masuk ke platform copytrade {broker?.name}, lalu follow strategi kami.
                {p.copytradeLink && !soon && (
                  <a href={p.copytradeLink} target="_blank" rel="noopener" className="btn-outline mt-3 w-full sm:w-auto">
                    Follow strategi ↗
                  </a>
                )}
              </Step>
              <Step n={3} title="Atur alokasi modal">
                Tentukan berapa modal yang ingin dialokasikan langsung di platform broker. Anda bisa berhenti follow kapan saja.
              </Step>
            </ol>
            {steps.length > 0 && (
              <div className="card mt-6">
                <h3 className="font-semibold">Instruksi lengkap</h3>
                <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-slate-700">
                  {steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              </div>
            )}
          </section>

          {/* 3. Fee */}
          <section className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-5">
            <h2 className="font-bold">Biaya</h2>
            <p className="mt-2 text-sm text-slate-700">
              {p.feeNote || `Tidak ada biaya di website ini. Fee copytrade diatur oleh platform ${broker?.name ?? "broker"}.`}
            </p>
          </section>
        </div>

        {/* 4. Formulir "Saya sudah follow" */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <div className="card">
            <h2 className="font-bold">Saya sudah follow</h2>
            <p className="mt-2 text-sm text-muted">
              Konfirmasikan nomor akun Anda agar tercatat sebagai akun Under IB. Akun yang terverifikasi berhak atas harga IB saat menyewa EA.
            </p>
            {broker && !soon ? (
              <FollowForm productId={p.id} brokerName={broker.name} next={`/copytrade/${p.slug}`} />
            ) : (
              <p className="mt-4 text-sm text-muted">Segera hadir.</p>
            )}
          </div>
          <RiskDisclaimer className="mt-4" />
        </aside>
      </div>
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="card flex gap-4">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white">{n}</span>
      <div className="flex flex-1 flex-col text-sm text-slate-600">
        <h3 className="mb-1 text-base font-semibold text-ink">{title}</h3>
        {children}
      </div>
    </li>
  );
}
