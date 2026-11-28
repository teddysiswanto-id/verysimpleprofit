import Link from "next/link";
import { FaqList } from "@/components/faq-list";
import { PerformanceCard } from "@/components/performance-card";
import { ProductCard } from "@/components/product-card";
import { RiskDisclaimer } from "@/components/risk-disclaimer";
import { LANDING } from "@/content/site";
import { getLandingData } from "@/lib/queries/public";

// Halaman di-cache dan diperbarui paling lambat tiap 5 menit (atau langsung saat admin menyimpan konten).
export const revalidate = 300;

const ICONS: Record<string, React.ReactNode> = {
  chart: (
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  ),
  clock: <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />,
  bolt: <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />,
};

function Check() {
  return <span className="mt-0.5 font-bold text-brand-600">✓</span>;
}

export default async function LandingPage() {
  const { products, testimonials, results, faqs, whatsappAdmin } = await getLandingData();
  const firstEa = products.find((p) => p.type === "EA" && p.status === "ACTIVE");
  const firstCopy = products.find((p) => p.type === "COPYTRADE" && p.status === "ACTIVE");
  const eaHref = firstEa ? `/produk/${firstEa.slug}` : "/produk";
  const copyHref = firstCopy ? `/copytrade/${firstCopy.slug}` : "/produk";
  const askHref = whatsappAdmin
    ? `https://wa.me/${whatsappAdmin}?text=${encodeURIComponent("Halo Very Simple Profit, saya ingin bertanya tentang EA / Copytrade.")}`
    : "/#faq";

  return (
    <>
      {/* 1. Hero */}
      <section className="border-b border-line bg-gradient-to-b from-white to-surface px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-trust-100 bg-trust-50 px-4 py-1.5 text-xs font-semibold text-trust sm:text-sm">
            <span className="size-2 animate-pulse rounded-full bg-brand-600" />
            {LANDING.hero.badge}
          </div>
          <h1 className="mb-6 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            {LANDING.hero.titleA}
            <span className="text-trust">{LANDING.hero.titleB}</span>
          </h1>
          <p className="mx-auto mb-5 max-w-3xl text-lg font-medium leading-relaxed sm:text-xl">{LANDING.hero.lead}</p>
          <p className="mx-auto mb-9 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{LANDING.hero.sub}</p>
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="#solusi" className="btn-primary w-full px-8 py-4 text-base shadow-md hover:shadow-lg sm:w-auto sm:text-lg">
              {LANDING.hero.ctaPrimary}
            </Link>
            <a
              href={askHref}
              {...(whatsappAdmin ? { target: "_blank", rel: "noopener" } : {})}
              className="btn-outline w-full px-6 py-4 text-base sm:w-auto"
            >
              {LANDING.hero.ctaSecondary}
            </a>
          </div>
          <p className="mt-4 text-xs text-muted sm:text-sm">{LANDING.hero.note}</p>
        </div>
      </section>

      {/* 2. Masalah */}
      <section id="masalah" className="scroll-mt-16 border-b border-line bg-surface px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto mb-12 max-w-3xl text-center sm:mb-16">
            <h2 className="mb-4 text-2xl font-bold sm:text-3xl">{LANDING.problems.title}</h2>
            <p className="text-base text-muted sm:text-lg">{LANDING.problems.intro}</p>
          </div>
          <div className="mb-12 grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-3">
            {LANDING.problems.items.map((it) => (
              <div key={it.title} className="rounded-xl border border-line bg-white p-6 shadow-sm sm:p-7">
                <div className="mb-5 flex size-11 items-center justify-center rounded-lg bg-trust-50 text-trust">
                  <svg aria-hidden className="size-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    {ICONS[it.icon]}
                  </svg>
                </div>
                <h3 className="mb-2.5 text-lg font-bold text-trust">{it.title}</h3>
                <p className="text-sm leading-relaxed text-muted sm:text-base">{it.text}</p>
              </div>
            ))}
          </div>
          <div className="mx-auto max-w-3xl rounded-xl border border-line bg-white p-6 text-center shadow-sm sm:p-8">
            <p className="text-base font-medium leading-relaxed sm:text-lg">{LANDING.problems.transition}</p>
          </div>
        </div>
      </section>

      {/* 3. Solusi */}
      <section id="solusi" className="scroll-mt-16 border-b border-line bg-white px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto mb-12 max-w-3xl text-center sm:mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600">{LANDING.solution.eyebrow}</span>
            <h2 className="mb-4 mt-2 text-2xl font-bold sm:text-4xl">{LANDING.solution.title}</h2>
            <p className="text-base text-muted sm:text-lg">{LANDING.solution.intro}</p>
          </div>
          <div className="grid grid-cols-1 items-stretch gap-8 md:grid-cols-2">
            {/* Opsi 1: EA */}
            <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-7 sm:p-9">
              <div>
                <div className="mb-4 inline-block rounded-md border border-line bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-trust">
                  {LANDING.solution.ea.badge}
                </div>
                <h3 className="mb-3 text-2xl font-bold text-trust">{LANDING.solution.ea.title}</h3>
                <p className="mb-6 text-base leading-relaxed text-muted">{LANDING.solution.ea.text}</p>
                <ul className="mb-8 space-y-3 text-sm sm:text-base">
                  {LANDING.solution.ea.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-3"><Check /><span>{pt}</span></li>
                  ))}
                </ul>
              </div>
              <Link
                href={eaHref}
                className="btn w-full border-2 border-trust py-3.5 text-base text-trust hover:bg-trust hover:text-white"
              >
                {LANDING.solution.ea.cta}
              </Link>
            </div>

            {/* Opsi 2: Copytrade */}
            <div className="relative flex flex-col justify-between rounded-2xl border-2 border-trust-bright bg-white p-7 shadow-lg sm:p-9">
              <div className="absolute -top-3.5 right-6 rounded-full bg-trust-bright px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-sm">
                {LANDING.solution.copytrade.ribbon}
              </div>
              <div>
                <div className="mb-4 inline-block rounded-md border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-600">
                  {LANDING.solution.copytrade.badge}
                </div>
                <h3 className="mb-3 text-2xl font-bold text-trust">{LANDING.solution.copytrade.title}</h3>
                <p className="mb-6 text-base leading-relaxed text-muted">{LANDING.solution.copytrade.text}</p>
                <ul className="mb-8 space-y-3 text-sm sm:text-base">
                  {LANDING.solution.copytrade.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-3"><Check /><span>{pt}</span></li>
                  ))}
                </ul>
              </div>
              <Link href={copyHref} className="btn-primary w-full py-3.5 text-base shadow-sm">
                {LANDING.solution.copytrade.cta}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Keunggulan */}
      <section id="keunggulan" className="scroll-mt-16 border-b border-line bg-surface px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto mb-12 max-w-3xl text-center sm:mb-16">
            <h2 className="mb-4 text-2xl font-bold sm:text-3xl">{LANDING.advantages.title}</h2>
            <p className="text-base text-muted sm:text-lg">{LANDING.advantages.intro}</p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8">
            {LANDING.advantages.items.map((a) => (
              <div key={a.title} className="flex items-start gap-4 rounded-xl border border-line bg-white p-6 shadow-sm sm:p-7">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-lg font-bold text-brand-600">✓</div>
                <div>
                  <h3 className="mb-1.5 text-lg font-bold">{a.title}</h3>
                  <p className="text-sm leading-relaxed text-muted sm:text-base">{a.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Cara kerja */}
      <section className="border-b border-line bg-white px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-2xl font-bold sm:text-3xl">Cara Kerjanya</h2>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LANDING.steps.map((s, i) => (
              <li key={s.title} className="card">
                <span className="grid size-8 place-items-center rounded-full bg-trust text-sm font-bold text-white">{i + 1}</span>
                <h3 className="mt-3 font-semibold text-trust">{s.title}</h3>
                <p className="mt-1 text-sm text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 6. Testimoni */}
      {testimonials.length > 0 && (
        <section className="border-b border-line bg-surface px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-center text-2xl font-bold sm:text-3xl">Kata Mereka</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <figure key={t.id} className="card flex flex-col">
                  <blockquote className="flex-1 text-sm leading-relaxed text-ink">“{t.quote}”</blockquote>
                  {t.screenshotUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={t.screenshotUrl} alt={`Screenshot dari ${t.name}`} loading="lazy" className="mt-4 rounded-lg border border-line" />
                  )}
                  <figcaption className="mt-4 flex items-center gap-3 text-sm font-semibold text-trust">
                    {t.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={t.photoUrl} alt="" className="size-9 rounded-full object-cover" loading="lazy" />
                    ) : (
                      <span className="grid size-9 place-items-center rounded-full bg-trust-50 text-trust">{t.name.slice(0, 1)}</span>
                    )}
                    {t.name}
                  </figcaption>
                </figure>
              ))}
            </div>
            <p className="mt-6 text-center text-xs text-muted">Pengalaman tiap pengguna berbeda dan tidak menjamin hasil yang sama.</p>
          </div>
        </section>
      )}

      {/* 7. Hasil backtest & live */}
      <section id="hasil" className="scroll-mt-16 border-b border-line bg-white px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-2xl font-bold sm:text-3xl">Hasil Backtest &amp; Live</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-muted">
            Setiap hasil diberi label jelas: <strong>Backtest</strong> (simulasi data historis) atau <strong>Live</strong> (akun nyata).
          </p>
          {results.length ? (
            <div className="mt-10 grid gap-6 lg:grid-cols-2">
              {results.map((r) => (
                <PerformanceCard key={r.id} r={r} productName={r.product?.name} />
              ))}
            </div>
          ) : (
            <p className="mt-10 text-center text-sm text-muted">Data hasil akan segera ditampilkan.</p>
          )}
        </div>
      </section>

      {/* 8. Akun pantau */}
      <section className="bg-ink px-4 py-16 text-white sm:px-6">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">{LANDING.monitor.title}</h2>
          <p className="max-w-2xl text-sm text-light sm:text-base">{LANDING.monitor.text}</p>
          <Link href={firstEa ? `${eaHref}#pantau` : "/produk"} className="btn bg-white text-trust hover:bg-trust-50">
            Minta Akses Pantau
          </Link>
        </div>
      </section>

      {/* 9. Produk */}
      <section className="border-b border-line bg-surface px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-2xl font-bold sm:text-3xl">Produk Kami</h2>
            <Link href="/produk" className="text-sm font-semibold text-trust hover:underline">Lihat semua →</Link>
          </div>
          {products.length ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>
          ) : (
            <p className="mt-8 text-sm text-muted">Produk akan segera tersedia.</p>
          )}
        </div>
      </section>

      {/* 10. FAQ */}
      <section id="faq" className="scroll-mt-16 bg-white px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center text-2xl font-bold sm:text-3xl">Pertanyaan yang Sering Diajukan</h2>
          <div className="mt-8">
            <FaqList items={faqs} />
          </div>
          <RiskDisclaimer className="mt-10" />
        </div>
      </section>

      {/* 11. CTA penutup */}
      <section id="mulai" className="bg-white px-4 pb-16 sm:px-6 sm:pb-24">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-2xl bg-trust p-8 text-center shadow-xl sm:p-14">
            <p className="mx-auto mb-5 max-w-2xl text-base leading-relaxed text-trust-100 sm:text-lg">{LANDING.closing.lead}</p>
            <h2 className="mb-8 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">{LANDING.closing.title}</h2>
            <Link
              href="/produk"
              className="btn rounded-xl bg-brand-500 px-8 py-4 text-base font-bold text-ink shadow-lg hover:bg-white sm:text-lg"
            >
              {LANDING.closing.cta}
            </Link>
            <p className="mx-auto mt-5 max-w-lg text-xs text-light sm:text-sm">{LANDING.closing.note}</p>
          </div>
        </div>
      </section>
    </>
  );
}
