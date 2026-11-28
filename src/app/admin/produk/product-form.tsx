"use client";

import { useState } from "react";
import { AdminForm, Field, SubmitButton } from "@/components/admin/admin-form";
import { saveProductAction } from "./actions";

export interface ProductFormValues {
  id?: string;
  type: "EA" | "COPYTRADE";
  name: string;
  slug: string;
  shortDesc: string;
  body: string;
  imageUrl: string | null;
  status: "ACTIVE" | "INACTIVE" | "COMING_SOON";
  sortOrder: number;
  platform: "MT4" | "MT5" | null;
  priceIb: number | null;
  priceNonIb: number | null;
  minCapital: number | null;
  durations: string;
  brokerIds: string[];
  brokerId: string | null;
  copytradeLink: string | null;
  instructions: string | null;
  feeNote: string | null;
}

export function ProductForm({ values, brokers }: { values: ProductFormValues; brokers: { id: string; name: string }[] }) {
  const [type, setType] = useState(values.type);
  const isEa = type === "EA";

  return (
    <AdminForm action={saveProductAction} className="space-y-6">
      {values.id && <input type="hidden" name="id" value={values.id} />}

      <section className="card space-y-4">
        <h2 className="font-bold">Umum</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Tipe">
            <select name="type" className="input" value={type} onChange={(e) => setType(e.target.value as "EA" | "COPYTRADE")} disabled={!!values.id}>
              <option value="EA">EA Sewa</option>
              <option value="COPYTRADE">Copytrade (info)</option>
            </select>
            {values.id && <input type="hidden" name="type" value={type} />}
          </Field>
          <Field label="Status">
            <select name="status" className="input" defaultValue={values.status}>
              <option value="ACTIVE">Aktif</option>
              <option value="COMING_SOON">Segera Hadir</option>
              <option value="INACTIVE">Nonaktif (disembunyikan)</option>
            </select>
          </Field>
          <Field label="Urutan tampil" hint="Angka kecil tampil lebih dulu">
            <input name="sortOrder" type="number" className="input" defaultValue={values.sortOrder} />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nama produk">
            <input name="name" className="input" defaultValue={values.name} required maxLength={120} placeholder="EA Miya MT4" />
          </Field>
          <Field label="Slug (URL)" hint="Kosongkan untuk dibuat otomatis dari nama">
            <input name="slug" className="input font-mono" defaultValue={values.slug} placeholder="ea-miya-mt4" />
          </Field>
        </div>
        <Field label="Deskripsi singkat" hint="Tampil di kartu produk & hasil pencarian Google (maks. 300 karakter)">
          <textarea name="shortDesc" className="input" rows={2} maxLength={300} defaultValue={values.shortDesc} required />
        </Field>
        <Field label="Deskripsi lengkap" hint="Pisahkan paragraf dengan baris kosong">
          <textarea name="body" className="input" rows={8} defaultValue={values.body} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Gambar (upload)" hint="JPG/PNG/WEBP, maks. 5 MB. Rasio 16:9 disarankan.">
            <input name="imageFile" type="file" accept="image/*" className="block w-full text-sm" />
          </Field>
          <Field label="…atau URL gambar">
            <input name="imageUrl" className="input" defaultValue={values.imageUrl ?? ""} placeholder="https://" />
          </Field>
        </div>
        {values.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={values.imageUrl} alt="" className="h-32 rounded-lg border border-slate-200 object-cover" />
        )}
      </section>

      {isEa ? (
        <section className="card space-y-4">
          <h2 className="font-bold">EA Sewa</h2>
          <div className="grid gap-4 sm:grid-cols-4">
            <Field label="Platform">
              <select name="platform" className="input" defaultValue={values.platform ?? "MT4"}>
                <option value="MT4">MT4</option>
                <option value="MT5">MT5</option>
              </select>
            </Field>
            <Field label="Harga Under IB" hint="Rp per akun per bulan">
              <input name="priceIb" inputMode="numeric" className="input" defaultValue={values.priceIb ?? ""} required />
            </Field>
            <Field label="Harga Non-IB" hint="Rp per akun per bulan">
              <input name="priceNonIb" inputMode="numeric" className="input" defaultValue={values.priceNonIb ?? ""} required />
            </Field>
            <Field label="Modal minimal (Rp)" hint="Opsional">
              <input name="minCapital" inputMode="numeric" className="input" defaultValue={values.minCapital ?? ""} />
            </Field>
          </div>
          <Field label="Durasi & diskon" hint='Format "bulan:diskon%", pisahkan dengan koma. Contoh: 1:0, 3:5, 6:10, 12:15'>
            <input name="durations" className="input font-mono" defaultValue={values.durations || "1:0, 3:5, 6:10, 12:15"} required />
          </Field>
          <Field label="Broker yang didukung/disarankan">
            <div className="flex flex-wrap gap-3">
              {brokers.map((b) => (
                <label key={b.id} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm">
                  <input type="checkbox" name="brokerIds" value={b.id} defaultChecked={values.brokerIds.includes(b.id)} className="accent-brand-600" />
                  {b.name}
                </label>
              ))}
              {!brokers.length && <span className="text-sm text-muted">Tambahkan broker dulu di menu Broker.</span>}
            </div>
          </Field>
        </section>
      ) : (
        <section className="card space-y-4">
          <h2 className="font-bold">Copytrade</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Broker" hint="Link pembukaan akun (IB) diambil dari data broker">
              <select name="brokerId" className="input" defaultValue={values.brokerId ?? ""} required>
                <option value="">Pilih broker</option>
                {brokers.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Link strategi di platform copytrade">
              <input name="copytradeLink" className="input" defaultValue={values.copytradeLink ?? ""} placeholder="https://" />
            </Field>
          </div>
          <Field label="Instruksi langkah demi langkah" hint="Satu langkah per baris">
            <textarea name="instructions" className="input" rows={5} defaultValue={values.instructions ?? ""} />
          </Field>
          <Field label="Keterangan fee">
            <textarea name="feeNote" className="input" rows={2} defaultValue={values.feeNote ?? ""} placeholder="Fee copytrade diatur oleh platform broker." />
          </Field>
        </section>
      )}

      <div className="flex justify-end">
        <SubmitButton>Simpan produk</SubmitButton>
      </div>
    </AdminForm>
  );
}
