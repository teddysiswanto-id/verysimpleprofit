import { RISK_DISCLAIMER } from "@/content/site";

export function RiskDisclaimer({ className = "" }: { className?: string }) {
  return (
    <aside
      role="note"
      className={`rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900 ${className}`}
    >
      <strong className="font-semibold">Peringatan risiko.</strong> {RISK_DISCLAIMER}
    </aside>
  );
}
