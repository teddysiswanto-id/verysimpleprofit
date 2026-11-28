import type { Metadata } from "next";
import { AdminForm, Field, SubmitButton } from "@/components/admin/admin-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { formatWaktuWib } from "@/lib/domain/dates";
import { addIbAccountAction, decideIbAccountAction, saveBrokerAction } from "./actions";

export const metadata: Metadata = { title: "Broker & Akun IB" };

export default async function AdminBrokerPage() {
  await requireAdmin();
  const [brokers, pending, verifiedCount] = await Promise.all([
    db.broker.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
    db.ibAccount.findMany({
      where: { verifiedAt: null },
      include: { broker: true, user: true },
      orderBy: { createdAt: "asc" },
      take: 200,
    }),
    db.ibAccount.count({ where: { verifiedAt: { not: null } } }),
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <section>
        <PageHeader title="Broker" description="Link IB dipakai di halaman produk, copytrade, dan form order." />
        <div className="space-y-3">
          {brokers.map((b) => (
            <AdminForm key={b.id} action={saveBrokerAction} className="card grid items-end gap-3 sm:grid-cols-[1fr_2fr_80px_auto_auto]">
              <input type="hidden" name="id" value={b.id} />
              <Field label="Nama"><input name="name" className="input" defaultValue={b.name} required /></Field>
              <Field label="Link pembukaan akun (IB)"><input name="ibLink" className="input" defaultValue={b.ibLink} required /></Field>
              <Field label="Urutan"><input name="sortOrder" type="number" className="input" defaultValue={b.sortOrder} /></Field>
              <label className="flex items-center gap-2 pb-3 text-sm">
                <input type="checkbox" name="isActive" defaultChecked={b.isActive} className="accent-brand-600" /> Aktif
              </label>
              <SubmitButton variant="outline">Simpan</SubmitButton>
            </AdminForm>
          ))}
          <AdminForm action={saveBrokerAction} resetOnSuccess className="card grid items-end gap-3 border-dashed sm:grid-cols-[1fr_2fr_80px_auto]">
            <Field label="Broker baru"><input name="name" className="input" placeholder="mis. Exness" required /></Field>
            <Field label="Link IB"><input name="ibLink" className="input" placeholder="https://" required /></Field>
            <Field label="Urutan"><input name="sortOrder" type="number" className="input" defaultValue={brokers.length + 1} /></Field>
            <SubmitButton>Tambah</SubmitButton>
          </AdminForm>
        </div>
      </section>

      <section>
        <PageHeader
          title="Akun IB"
          description={`${verifiedCount} akun terverifikasi. Akun terverifikasi otomatis mendapat harga Under IB tanpa menunggu admin.`}
        />
        <h2 className="mb-3 font-semibold">Konfirmasi &quot;Saya sudah follow&quot; menunggu verifikasi ({pending.length})</h2>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-slate-50 text-left text-xs text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Broker</th>
                <th className="px-4 py-3 font-medium">Nomor akun</th>
                <th className="px-4 py-3 font-medium">Member</th>
                <th className="px-4 py-3 font-medium">Dikirim</th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pending.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3">{a.broker.name}</td>
                  <td className="px-4 py-3 font-mono">{a.accountNumber}</td>
                  <td className="px-4 py-3">
                    {a.user ? (
                      <>
                        {a.user.name}
                        <div className="text-xs text-muted">{a.user.email}</div>
                      </>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">{formatWaktuWib(a.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <AdminForm action={decideIbAccountAction} className="">
                        <input type="hidden" name="id" value={a.id} />
                        <input type="hidden" name="decision" value="verify" />
                        <SubmitButton className="px-3 py-1.5 text-xs">Verifikasi</SubmitButton>
                      </AdminForm>
                      <AdminForm action={decideIbAccountAction} className="" confirm="Hapus konfirmasi ini?">
                        <input type="hidden" name="id" value={a.id} />
                        <input type="hidden" name="decision" value="delete" />
                        <SubmitButton variant="outline" className="px-3 py-1.5 text-xs">Hapus</SubmitButton>
                      </AdminForm>
                    </div>
                  </td>
                </tr>
              ))}
              {!pending.length && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-muted">Tidak ada yang menunggu.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <AdminForm action={addIbAccountAction} resetOnSuccess className="card mt-6 space-y-3">
          <h2 className="font-semibold">Tambah akun IB terverifikasi secara manual</h2>
          <p className="text-xs text-muted">Mis. dari laporan portal IB broker. Pisahkan nomor dengan koma, spasi, atau baris baru.</p>
          <div className="grid gap-3 sm:grid-cols-[200px_1fr]">
            <Field label="Broker">
              <select name="brokerId" className="input" required>
                {brokers.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Nomor akun">
              <textarea name="accountNumbers" className="input font-mono" rows={2} placeholder="12345678, 87654321" />
            </Field>
          </div>
          <SubmitButton>Tandai terverifikasi</SubmitButton>
        </AdminForm>
      </section>
    </div>
  );
}
