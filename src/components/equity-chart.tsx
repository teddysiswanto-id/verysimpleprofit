export interface EquityPoint {
  t: string;
  v: number;
}

export function parseEquity(json: unknown): EquityPoint[] {
  if (!Array.isArray(json)) return [];
  return json
    .filter((p): p is EquityPoint => typeof p?.t === "string" && typeof p?.v === "number" && Number.isFinite(p.v))
    .slice(0, 500);
}

/**
 * Grafik equity sederhana (SVG, dirender di server, tanpa JavaScript di browser).
 */
export function EquityChart({ points, label }: { points: EquityPoint[]; label: string }) {
  if (points.length < 2) {
    return <div className="grid h-40 place-items-center rounded-lg bg-slate-50 text-xs text-muted">Grafik belum tersedia</div>;
  }
  const W = 600;
  const H = 200;
  const PAD = { l: 8, r: 8, t: 12, b: 22 };
  const vals = points.map((p) => p.v);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = max - min || 1;
  const x = (i: number) => PAD.l + (i / (points.length - 1)) * (W - PAD.l - PAD.r);
  const y = (v: number) => PAD.t + (1 - (v - min) / span) * (H - PAD.t - PAD.b);
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(" ");
  const area = `${line} L${x(points.length - 1).toFixed(1)},${H - PAD.b} L${x(0).toFixed(1)},${H - PAD.b} Z`;
  const first = points[0];
  const last = points[points.length - 1];

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="h-auto w-full">
        <defs>
          <linearGradient id="eq-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#16a34a" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#16a34a" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} stroke="#e2e8f0" />
        <path d={area} fill="url(#eq-fill)" />
        <path d={line} fill="none" stroke="#15803d" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        <text x={PAD.l} y={H - 6} fontSize="11" fill="#64748b">{first.t}</text>
        <text x={W - PAD.r} y={H - 6} fontSize="11" fill="#64748b" textAnchor="end">{last.t}</text>
      </svg>
      <figcaption className="sr-only">
        {label}: dari {first.v} ({first.t}) ke {last.v} ({last.t})
      </figcaption>
    </figure>
  );
}
