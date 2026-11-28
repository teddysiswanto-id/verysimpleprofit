"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { calculatePrice, formatRupiah } from "@/lib/domain/pricing";
import { IB_STATUS_LABEL, type IbStatus } from "@/lib/domain/types";
import { createOrderAction, type CreateOrderResult } from "./actions";

interface Props {
  product: {
    id: string;
    name: string;
    platform: string;
    priceIb: number;
    priceNonIb: number;
    durations: { months: number; discountPercent: number }[];
    brokers: { name: string; ibLink: string }[];
  };
  initialIb?: IbStatus;
}

interface Row {
  key: number;
  accountNumber: string;
  server: string;
}

let nextKey = 1;
const emptyRow = (): Row => ({ key: nextKey++, accountNumber: "", server: "" });

export function OrderForm({ product, initialIb }: Props) {
  const [ibStatus, setIbStatus] = useState<IbStatus>(initialIb ?? "NON_IB");
  const [months, setMonths] = useState(product.durations[0].months);
  const [rows, setRows] = useState<Row[]>([emptyRow()]);
  const [agree, setAgree] = useState(false);
  const [step, setStep] = useState<"form" | "review">("form");
  const [result, setResult] = useState<CreateOrderResult>({});
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();

  const duration = product.durations.find((d) => d.months === months)!;
  const price = useMemo(
    () =>
      calculatePrice({
        priceIb: product.priceIb,
        priceNonIb: product.priceNonIb,
        ibStatus,
        months,
        accounts: Math.max(rows.length, 1),
        discountPercent: duration.discountPercent,
      }),
    [product, ibStatus, months, rows.length, duration],
  );

  const errors = { ...localErrors, ...(result.fieldErrors ?? {}) };

  function updateRow(key: number, patch: Partial<Row>) {
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    const seen = new Set<string>();
    rows.forEach((r, i) => {
      const n = r.accountNumber.trim();
      if (!/^\d{4,15}$/.test(n)) e[`accounts.${i}.accountNumber`] = "Nomor akun harus 4–15 digit angka";
      else if (seen.has(n)) e[`accounts.${i}.accountNumber`] = "Nomor akun ganda";
      seen.add(n);
      if (r.server.trim().length < 2) e[`accounts.${i}.server`] = "Server wajib diisi";
    });
    if (!agree) e.agree = "Anda harus menyetujui Syarat & Ketentuan";
    setLocalErrors(e);
    return Object.keys(e).length === 0;
  }

  function toReview() {
    setResult({});
    if (validate()) {
      setStep("review");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function submit() {
    startTransition(async () => {
      const res = await createOrderAction({
        productId: product.id,
        ibStatus,
        months,
        agree,
        accounts: rows.map((r) => ({ accountNumber: r.accountNumber.trim(), server: r.server.trim() })),
      });
      // Jika berhasil, server mengarahkan ke halaman pesanan; kode di bawah hanya untuk kasus gagal.
      setResult(res ?? {});
      if (res?.fieldErrors) setStep("form");
    });
  }

  if (step === "review") {
    return (
      <section className="card mt-8">
        <h2 className="text-lg font-bold">Ringkasan order</h2>
        <dl className="mt-4 divide-y divide-slate-100 text-sm">
          <SummaryRow label="Produk" value={`${product.name} (${product.platform})`} />
          <SummaryRow label="Status IB" value={IB_STATUS_LABEL[ibStatus]} />
          <SummaryRow label="Durasi" value={`${months} bulan`} />
          <div className="py-3">
            <dt className="text-muted">Akun ({rows.length})</dt>
            <dd className="mt-2">
              <ul className="space-y-1">
                {rows.map((r) => (
                  <li key={r.key} className="flex justify-between gap-4 rounded bg-slate-50 px-3 py-2 font-mono text-xs">
                    <span>{r.accountNumber}</span>
                    <span className="truncate text-muted">{r.server}</span>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
          <SummaryRow
            label="Harga"
            value={`${formatRupiah(price.pricePerAccount)} × ${rows.length} akun × ${months} bulan`}
          />
          {price.discount > 0 && <SummaryRow label={`Diskon ${duration.discountPercent}%`} value={`−${formatRupiah(price.discount)}`} />}
          <SummaryRow label="Total" value={formatRupiah(price.subtotal)} strong />
        </dl>
        <p className="mt-3 text-xs text-muted">
          Kode unik 3 digit akan ditambahkan ke total untuk memudahkan verifikasi transfer.
        </p>
        {ibStatus === "UNDER_IB" && (
          <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
            Order Under IB akan diverifikasi dulu oleh admin (jam kerja). Instruksi pembayaran dikirim setelah semua akun
            terverifikasi under IB kami. Jika akun sudah pernah diverifikasi, instruksi langsung muncul.
          </p>
        )}
        {result.error && <p className="mt-4 text-sm text-red-600">{result.error}</p>}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" className="btn-outline" onClick={() => setStep("form")} disabled={pending}>
            Ubah
          </button>
          <button type="button" className="btn-primary" onClick={submit} disabled={pending}>
            {pending ? "Membuat order…" : "Konfirmasi order"}
          </button>
        </div>
      </section>
    );
  }

  return (
    <form
      className="mt-8 space-y-8"
      onSubmit={(e) => {
        e.preventDefault();
        toReview();
      }}
    >
      {/* 1. Status IB */}
      <fieldset className="card">
        <legend className="px-1 font-bold">1. Status IB</legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {(["UNDER_IB", "NON_IB"] as const).map((s) => (
            <label
              key={s}
              className={`cursor-pointer rounded-lg border p-4 ${ibStatus === s ? "border-brand-500 bg-brand-50" : "border-slate-200"}`}
            >
              <input type="radio" name="ibStatus" value={s} checked={ibStatus === s} onChange={() => setIbStatus(s)} className="sr-only" />
              <span className="block font-semibold">{IB_STATUS_LABEL[s]}</span>
              <span className="mt-1 block text-sm">
                {formatRupiah(s === "UNDER_IB" ? product.priceIb : product.priceNonIb)}
                <span className="text-muted"> /akun/bulan</span>
              </span>
              <span className="mt-1 block text-xs text-muted">
                {s === "UNDER_IB" ? "Akun dibuka lewat link IB kami. Diverifikasi admin." : "Akun di broker mana pun."}
              </span>
            </label>
          ))}
        </div>
        {ibStatus === "UNDER_IB" && product.brokers.length > 0 && (
          <p className="mt-3 text-xs text-muted">
            Belum punya akun under IB? Buka lewat:{" "}
            {product.brokers.map((b, i) => (
              <span key={b.name}>
                {i > 0 && ", "}
                <a href={b.ibLink} target="_blank" rel="noopener sponsored" className="font-semibold text-brand-700 underline">
                  {b.name}
                </a>
              </span>
            ))}
          </p>
        )}
      </fieldset>

      {/* 2. Akun */}
      <fieldset className="card">
        <legend className="px-1 font-bold">2. Akun {product.platform}</legend>
        <p className="mt-1 text-xs text-muted">Lisensi dikunci ke nomor akun ini. Pastikan nomor dan server benar.</p>
        <div className="mt-4 space-y-3">
          {rows.map((r, i) => (
            <div key={r.key} className="rounded-lg border border-slate-200 p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted">Akun {i + 1}</span>
                {rows.length > 1 && (
                  <button
                    type="button"
                    className="text-xs font-semibold text-red-600 hover:underline"
                    onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}
                  >
                    Hapus
                  </button>
                )}
              </div>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor={`acc-${r.key}`}>Nomor akun</label>
                  <input
                    id={`acc-${r.key}`}
                    className="input font-mono"
                    inputMode="numeric"
                    autoComplete="off"
                    value={r.accountNumber}
                    onChange={(e) => updateRow(r.key, { accountNumber: e.target.value.replace(/\D/g, "") })}
                    placeholder="12345678"
                  />
                  <FieldError msg={errors[`accounts.${i}.accountNumber`]} />
                </div>
                <div>
                  <label className="label" htmlFor={`srv-${r.key}`}>Server broker</label>
                  <input
                    id={`srv-${r.key}`}
                    className="input"
                    autoComplete="off"
                    value={r.server}
                    onChange={(e) => updateRow(r.key, { server: e.target.value })}
                    placeholder="mis. XMGlobal-Real 25"
                  />
                  <FieldError msg={errors[`accounts.${i}.server`]} />
                </div>
              </div>
            </div>
          ))}
        </div>
        {rows.length < 50 && (
          <button type="button" className="btn-outline mt-3" onClick={() => setRows((rs) => [...rs, emptyRow()])}>
            + Tambah akun
          </button>
        )}
      </fieldset>

      {/* 3. Durasi */}
      <fieldset className="card">
        <legend className="px-1 font-bold">3. Durasi sewa</legend>
        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {product.durations.map((d) => (
            <label
              key={d.months}
              className={`cursor-pointer rounded-lg border p-3 text-center ${months === d.months ? "border-brand-500 bg-brand-50" : "border-slate-200"}`}
            >
              <input type="radio" name="months" checked={months === d.months} onChange={() => setMonths(d.months)} className="sr-only" />
              <span className="block font-semibold">{d.months} bulan</span>
              {d.discountPercent > 0 && <span className="text-xs font-bold text-brand-700">Hemat {d.discountPercent}%</span>}
            </label>
          ))}
        </div>
      </fieldset>

      {/* Total & S&K */}
      <div className="card">
        <div className="flex items-end justify-between gap-4">
          <div className="text-sm text-muted">
            {formatRupiah(price.pricePerAccount)} × {rows.length} akun × {months} bulan
            {price.discount > 0 && <span className="block text-brand-700">Diskon {duration.discountPercent}%: −{formatRupiah(price.discount)}</span>}
          </div>
          <div className="text-right">
            <div className="text-xs text-muted">Total</div>
            <div className="text-2xl font-bold tabular-nums">{formatRupiah(price.subtotal)}</div>
          </div>
        </div>
        <label className="mt-5 flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-1 size-4 accent-brand-600" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          <span>
            Saya menyetujui{" "}
            <Link href="/syarat-ketentuan" target="_blank" className="font-semibold underline">Syarat &amp; Ketentuan</Link>,
            termasuk <strong>pembelian final tanpa refund</strong> dan aturan ganti akun (hanya Under IB, maks. 1x per 90 hari per akun).
          </span>
        </label>
        <FieldError msg={errors.agree} />
        {result.error && !result.fieldErrors && <p className="mt-3 text-sm text-red-600">{result.error}</p>}
        <button type="submit" className="btn-primary mt-5 w-full py-3 text-base">
          Lanjut ke ringkasan
        </button>
      </div>
    </form>
  );
}

function SummaryRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-4 py-3">
      <dt className="text-muted">{label}</dt>
      <dd className={`text-right ${strong ? "text-lg font-bold" : "font-medium"}`}>{value}</dd>
    </div>
  );
}

function FieldError({ msg }: { msg?: string }) {
  return msg ? <p className="mt-1 text-xs text-red-600">{msg}</p> : null;
}
