import type { Metadata } from "next";
import type { PerformanceResult } from "@prisma/client";
import { AdminForm, Field, SubmitButton } from "@/components/admin/admin-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { formatEquity } from "@/lib/domain/admin-parse";
import { saveResultAction } from "../actions";
import { DeleteButton } from "../delete-button";

export const metadata: Metadata = { title: "Hasil Backtest & Live" };

function ResultFields({ r, products }: { r?: PerformanceResult; products: { id: string; name: string }[] }) {
  return (
    <>
      {r && <input type="hidden" name="id" value={r.id} />}
      <div className="grid gap-3 sm:grid-cols-[140px_1fr_1fr]">
        <Field label="Jenis">
          <select name="kind" className="input" defaultValue={r?.kind ?? "BACKTEST"}>
            <option value="BACKTEST">Backtest</option>
            <option value="LIVE">Live</option>
          </select>
        </Field>
        <Field label="Judul"><input name="title" className="input" defaultValue={r?.title} required placeholder="Backtest EURUSD 2023–2025" /></Field>
        <Field label="Periode"><input name="period" className="input" defaultValue={r?.period} required placeholder="Jan 2023 – Des 2025" /></Field>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label="Profit (%)"><input name="profitPct" inputMode="decimal" className="input" defaultValue={r ? String(r.profitPct) : ""} required /></Field>
        <Field label="Max drawdown (%)"><input name="maxDrawdown" inputMode="decimal" className="input" defaultValue={r ? String(r.maxDrawdown) : ""} required /></Field>
        <Field label="Win rate (%)"><input name="winRate" inputMode="decimal" className="input" defaultValue={r ? String(r.winRate) : ""} required /></Field>
        <Field label="Profit factor"><input name="profitFactor" inputMode="decimal" className="input" defaultValue={r ? String(r.profitFactor) : ""} required /></Field>
      </div>
      <Field label="Data grafik equity" hint="Satu titik per baris: label, nilai. Contoh: 2025-01, 10000">
        <textarea name="equity" className="input font-mono text-xs" rows={5} defaultValue={r ? formatEquity(r.equityJson) : ""} />
      </Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Produk terkait">
          <select name="productId" className="input" defaultValue={r?.productId ?? ""}>
            <option value="">(tidak ada)</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Screenshot (opsional)">
          <input name="screenshotFile" type="file" accept="image/*" className="block w-full text-sm" />
          <input name="screenshotUrl" className="input mt-2" defaultValue={r?.screenshotUrl ?? ""} placeholder="https://" />
        </Field>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-end gap-4">
          <Field label="Urutan" className="w-24"><input name="sortOrder" type="number" className="input" defaultValue={r?.sortOrder ?? 0} /></Field>
          <label className="flex items-center gap-2 pb-3 text-sm">
            <input type="checkbox" name="isActive" defaultChecked={r?.isActive ?? true} className="accent-brand-600" /> Tampilkan
          </label>
        </div>
        <SubmitButton variant={r ? "outline" : "primary"}>{r ? "Simpan" : "Tambah hasil"}</SubmitButton>
      </div>
    </>
  );
}

export default async function AdminHasilPage() {
  await requireAdmin();
  const [items, products] = await Promise.all([
    db.performanceResult.findMany({ orderBy: { sortOrder: "asc" } }),
    db.product.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
  ]);
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Hasil Backtest & Live"
        description="Landing menampilkan 4 hasil teratas; halaman produk menampilkan hasil terkait produk itu. Label Backtest/Live selalu tampil."
      />
      <div className="space-y-4">
        {items.map((r) => (
          <div key={r.id} className="card">
            <AdminForm action={saveResultAction} className="space-y-3">
              <ResultFields r={r} products={products} />
            </AdminForm>
            <div className="mt-2 flex justify-end"><DeleteButton id={r.id} kind="result" /></div>
          </div>
        ))}
        <div className="card border-dashed">
          <h2 className="mb-3 font-semibold">Hasil baru</h2>
          <AdminForm action={saveResultAction} resetOnSuccess className="space-y-3">
            <ResultFields products={products} />
          </AdminForm>
        </div>
      </div>
    </div>
  );
}
