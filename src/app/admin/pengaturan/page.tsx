import type { Metadata } from "next";
import { AdminForm, Field, SubmitButton } from "@/components/admin/admin-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth/session";
import { formatBanksText } from "@/lib/domain/admin-parse";
import { getSettings } from "@/lib/settings";
import { saveSettingsAction } from "./actions";

export const metadata: Metadata = { title: "Pengaturan" };

export default async function PengaturanPage() {
  await requireAdmin();
  const s = await getSettings();
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Pengaturan" description="Link IB per broker diatur di menu Broker. Template email menyusul di Milestone 11." />
      <AdminForm action={saveSettingsAction} className="card space-y-5">
        <Field label="Rekening tujuan transfer" hint='Satu rekening per baris, format: Bank | Nomor | Nama pemilik. Contoh: BCA | 1234567890 | PT Contoh'>
          <textarea name="banks" className="input font-mono text-sm" rows={4} defaultValue={formatBanksText(s.banks)} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Batas waktu bayar (jam)" hint="Order belum dibayar otomatis kedaluwarsa">
            <input name="payDeadlineHours" type="number" min={1} max={168} className="input" defaultValue={s.payDeadlineHours} />
          </Field>
          <Field label="Email notifikasi admin" hint="Kosong = ADMIN_EMAIL">
            <input name="adminNotifyEmail" type="email" className="input" defaultValue={s.adminNotifyEmail} />
          </Field>
          <Field label="WhatsApp admin" hint="Untuk tombol kontak (opsional)">
            <input name="whatsappAdmin" className="input" defaultValue={s.whatsappAdmin} placeholder="62812…" />
          </Field>
        </div>
        <div className="flex justify-end">
          <SubmitButton>Simpan pengaturan</SubmitButton>
        </div>
      </AdminForm>
    </div>
  );
}
