import type { Metadata } from "next";
import type { Testimonial } from "@prisma/client";
import { AdminForm, Field, SubmitButton } from "@/components/admin/admin-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { saveTestimonialAction } from "../actions";
import { DeleteButton } from "../delete-button";

export const metadata: Metadata = { title: "Testimoni" };

function TestimonialFields({ t }: { t?: Testimonial }) {
  return (
    <>
      {t && <input type="hidden" name="id" value={t.id} />}
      <div className="grid gap-3 sm:grid-cols-[1fr_100px]">
        <Field label="Nama / inisial"><input name="name" className="input" defaultValue={t?.name} required placeholder="Budi S., Surabaya" /></Field>
        <Field label="Urutan"><input name="sortOrder" type="number" className="input" defaultValue={t?.sortOrder ?? 0} /></Field>
      </div>
      <Field label="Kutipan"><textarea name="quote" className="input" rows={3} defaultValue={t?.quote} required /></Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Foto (opsional)" hint="Upload atau isi URL">
          <input name="photoFile" type="file" accept="image/*" className="block w-full text-sm" />
          <input name="photoUrl" className="input mt-2" defaultValue={t?.photoUrl ?? ""} placeholder="https://" />
        </Field>
        <Field label="Screenshot (opsional)" hint="Upload atau isi URL">
          <input name="screenshotFile" type="file" accept="image/*" className="block w-full text-sm" />
          <input name="screenshotUrl" className="input mt-2" defaultValue={t?.screenshotUrl ?? ""} placeholder="https://" />
        </Field>
      </div>
      <div className="flex items-center justify-between gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isActive" defaultChecked={t?.isActive ?? true} className="accent-brand-600" /> Tampilkan
        </label>
        <SubmitButton variant={t ? "outline" : "primary"}>{t ? "Simpan" : "Tambah testimoni"}</SubmitButton>
      </div>
    </>
  );
}

export default async function AdminTestimoniPage() {
  await requireAdmin();
  const items = await db.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Testimoni" description="Pastikan ada izin dari pemberi testimoni. Hindari klaim 'pasti profit'." />
      <div className="space-y-3">
        {items.map((t) => (
          <div key={t.id} className="card">
            <AdminForm action={saveTestimonialAction} className="space-y-3">
              <TestimonialFields t={t} />
            </AdminForm>
            <div className="mt-2 flex justify-end"><DeleteButton id={t.id} kind="testimonial" /></div>
          </div>
        ))}
        <div className="card border-dashed">
          <h2 className="mb-3 font-semibold">Testimoni baru</h2>
          <AdminForm action={saveTestimonialAction} resetOnSuccess className="space-y-3">
            <TestimonialFields />
          </AdminForm>
        </div>
      </div>
    </div>
  );
}
