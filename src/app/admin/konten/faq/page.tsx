import type { Metadata } from "next";
import { AdminForm, Field, SubmitButton } from "@/components/admin/admin-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { saveFaqAction } from "../actions";
import { DeleteButton } from "../delete-button";

export const metadata: Metadata = { title: "FAQ" };

function FaqFields({ q }: { q?: { id: string; question: string; answer: string; isActive: boolean; sortOrder: number } }) {
  return (
    <>
      {q && <input type="hidden" name="id" value={q.id} />}
      <Field label="Pertanyaan"><input name="question" className="input" defaultValue={q?.question} required /></Field>
      <Field label="Jawaban"><textarea name="answer" className="input" rows={3} defaultValue={q?.answer} required /></Field>
      <div className="flex flex-wrap items-end gap-4">
        <Field label="Urutan" className="w-24"><input name="sortOrder" type="number" className="input" defaultValue={q?.sortOrder ?? 0} /></Field>
        <label className="flex items-center gap-2 pb-3 text-sm">
          <input type="checkbox" name="isActive" defaultChecked={q?.isActive ?? true} className="accent-brand-600" /> Tampilkan
        </label>
        <SubmitButton variant={q ? "outline" : "primary"}>{q ? "Simpan" : "Tambah FAQ"}</SubmitButton>
      </div>
    </>
  );
}

export default async function AdminFaqPage() {
  await requireAdmin();
  const faqs = await db.faq.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="FAQ" description="Tampil di landing page, diurutkan berdasarkan angka urutan." />
      <div className="space-y-3">
        {faqs.map((q) => (
          <div key={q.id} className="card">
            <AdminForm action={saveFaqAction} className="space-y-3">
              <FaqFields q={q} />
            </AdminForm>
            <div className="mt-2 flex justify-end"><DeleteButton id={q.id} kind="faq" /></div>
          </div>
        ))}
        <div className="card border-dashed">
          <h2 className="mb-3 font-semibold">FAQ baru</h2>
          <AdminForm action={saveFaqAction} resetOnSuccess className="space-y-3">
            <FaqFields />
          </AdminForm>
        </div>
      </div>
    </div>
  );
}
