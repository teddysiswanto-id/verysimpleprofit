import { EquityChart, parseEquity } from "./equity-chart";

interface Result {
  id: string;
  kind: "BACKTEST" | "LIVE";
  title: string;
  period: string;
  profitPct: unknown;
  maxDrawdown: unknown;
  winRate: unknown;
  profitFactor: unknown;
  equityJson: unknown;
  screenshotUrl: string | null;
}

const num = (v: unknown) => Number(v as number).toLocaleString("id-ID", { maximumFractionDigits: 2 });

export function PerformanceCard({ r, productName }: { r: Result; productName?: string }) {
  const live = r.kind === "LIVE";
  return (
    <article className="card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span
            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
              live ? "bg-brand-100 text-brand-700" : "bg-slate-100 text-slate-700"
            }`}
          >
            {live ? "LIVE" : "BACKTEST"}
          </span>
          <h3 className="mt-2 font-semibold">{r.title}</h3>
          {productName && <p className="text-xs text-muted">{productName}</p>}
        </div>
        <p className="text-xs text-muted">{r.period}</p>
      </div>
      <div className="mt-4">
        <EquityChart points={parseEquity(r.equityJson)} label={`Grafik equity ${r.title}`} />
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <Stat label="Profit" value={`${num(r.profitPct)}%`} />
        <Stat label="Max drawdown" value={`${num(r.maxDrawdown)}%`} />
        <Stat label="Win rate" value={`${num(r.winRate)}%`} />
        <Stat label="Profit factor" value={num(r.profitFactor)} />
      </dl>
      {!live && (
        <p className="mt-3 text-xs text-muted">Hasil backtest adalah simulasi data historis, bukan hasil akun nyata.</p>
      )}
    </article>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
