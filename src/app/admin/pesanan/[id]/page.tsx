import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminForm, Field, SubmitButton } from "@/components/admin/admin-form";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { CopyButton } from "@/app/member/pesanan/[id]/copy-button";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { dbDateToPlain, formatTanggal, formatWaktuWib, todayWib, wibDateOf } from "@/lib/domain/dates";
import { computeActivation } from "@/lib/domain/license";
import { formatRupiah } from "@/lib/domain/pricing";
import { IB_STATUS_LABEL } from "@/lib/domain/types";
import { signedViewUrl } from "@/lib/storage";
import { approveIbAction, approvePaymentAction, rejectIbAction, rejectPaymentAction, uploadLicenseAction } from "./actions";

export const metadata: Metadata = { title: "Detail Pesanan" };

export default async function AdminPesananDetail(props: PageProps<"/admin/pesanan/[id]">) {
  await requireAdmin();
  const { id } = await props.params;
  const order = await db.order.findUnique({
    where: { id },
    include: {
      user: true,
      product: { include: { brokers: { include: { broker: true } } } },
      accounts: { orderBy: { accountNumber: "asc" } },
      payments: { orderBy: { createdAt: "desc" } },
      licenseFiles: { orderBy: { version: "desc" } },
      parentOrder: { select: { id: true, number: true, endsOn: true } },
    },
  });
  if (!order) notFound();

  const accountNumbers = order.accounts.map((a) => a.accountNumber);
  const [ibRows, brokers] = await Promise.all([
    db.ibAccount.findMany({ where: { accountNumber: { in: accountNumbers } }, include: { broker: true } }),
    db.broker.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
  ]);
  const ibOf = (n: string) => ibRows.filter((r) => r.accountNumber === n);

  // Link sementara untuk melihat bukti transfer (bucket privat).
  const proofs = await Promise.all(
    order.payments.map(async (p) => {
      let url: string | null = null;
      if (p.proofKey) {
        try {
          url = await signedViewUrl(p.proofKey);
        } catch {
          url = null;
        }
      }
      return { ...p, url, isPdf: p.proofKey?.toLowerCase().endsWith(".pdf") ?? false };
    }),
  );

  // Pratinjau masa aktif jika file diunggah hari ini (dipakai untuk ringkasan siap salin).
  const preview =
    order.startsOn && order.endsOn
      ? { startsOn: dbDateToPlain(order.startsOn), endsOn: dbDateToPlain(order.endsOn) }
      : computeActivation({
          today: todayWib(),
          months: order.months,
          parent: order.parentOrder?.endsOn ? { endsOn: dbDateToPlain(order.parentOrder.endsOn) } : undefined,
          orderCreatedOn: wibDateOf(order.createdAt),
        });

  const summary = [
    `Produk   : ${order.product.name} (${order.product.platform ?? "MT4"})`,
    `Order    : ${order.number}`,
    `Berakhir : ${preview.endsOn}`,
    `Akun     :`,
    ...order.accounts.map((a) => `  ${a.accountNumber}  ${a.server}`),
  ].join("\n");
  const accountsOnly = order.accounts.map((a) => a.accountNumber).join(",");
  const defaultBrokerId = order.product.brokers[0]?.brokerId ?? brokers[0]?.id;
  const waLink = order.user.whatsapp ? `https://wa.me/${order.user.whatsapp}` : null;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link href="/admin/pesanan" className="text-sm text-muted hover:underline">← Pesanan</Link>

      <div className="card flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-sm font-semibold">{order.number}</p>
          <h1 className="mt-1 text-xl font-bold">{order.product.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {IB_STATUS_LABEL[order.ibStatus]} · {order.accountsCount} akun · {order.months} bulan · dibuat {formatWaktuWib(order.createdAt)}
          </p>
          {order.parentOrder && (
            <p className="mt-1 text-sm">
              Perpanjangan dari{" "}
              <Link href={`/admin/pesanan/${order.parentOrder.id}`} className="font-mono text-brand-700 underline">
                {order.parentOrder.number}
              </Link>
            </p>
          )}
        </div>
        <div className="text-right">
          <OrderStatusBadge status={order.status} />
          <p className="mt-2 text-2xl font-bold tabular-nums">{formatRupiah(order.total)}</p>
          <p className="text-xs text-muted">
            {formatRupiah(order.subtotal)} + kode {order.uniqueCode}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          {/* Aksi sesuai status */}
          {order.status === "VERIFYING_IB" && (
            <section className="card border-amber-300">
              <h2 className="font-bold">Verifikasi status IB</h2>
              <p className="mt-1 text-sm text-muted">
                Cek di portal IB broker bahwa semua akun di bawah terdaftar di bawah IB Anda. Setelah disetujui, instruksi pembayaran dikirim ke member.
              </p>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <AdminForm action={approveIbAction}>
                  <input type="hidden" name="orderId" value={order.id} />
                  <Field label="Broker tempat akun terdaftar">
                    <select name="brokerId" className="input" defaultValue={defaultBrokerId}>
                      {brokers.map((b) => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                  </Field>
                  <SubmitButton>Setujui IB</SubmitButton>
                </AdminForm>
                <AdminForm action={rejectIbAction} confirm="Tolak order ini?">
                  <input type="hidden" name="orderId" value={order.id} />
                  <Field label="Alasan penolakan (dikirim ke member)">
                    <textarea name="reason" className="input" rows={2} defaultValue="Akun belum terdaftar di bawah IB kami." />
                  </Field>
                  <SubmitButton variant="danger">Tolak</SubmitButton>
                </AdminForm>
              </div>
            </section>
          )}

          {order.status === "VERIFYING" && (
            <section className="card border-sky-300">
              <h2 className="font-bold">Verifikasi pembayaran</h2>
              <p className="mt-1 text-sm text-muted">
                Cocokkan mutasi rekening dengan nominal <strong>{formatRupiah(order.total)}</strong> (kode unik {order.uniqueCode}).
              </p>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <AdminForm action={approvePaymentAction}>
                  <input type="hidden" name="orderId" value={order.id} />
                  <SubmitButton>Setujui pembayaran</SubmitButton>
                </AdminForm>
                <AdminForm action={rejectPaymentAction} confirm="Tolak pembayaran ini?">
                  <input type="hidden" name="orderId" value={order.id} />
                  <Field label="Alasan (dikirim ke member)">
                    <textarea name="reason" className="input" rows={2} required />
                  </Field>
                  <Field label="Tindakan">
                    <select name="mode" className="input" defaultValue="reupload">
                      <option value="reupload">Minta unggah ulang bukti</option>
                      <option value="reject">Tolak order</option>
                    </select>
                  </Field>
                  <SubmitButton variant="danger">Tolak pembayaran</SubmitButton>
                </AdminForm>
              </div>
            </section>
          )}

          {/* Ringkasan siap salin */}
          {["AWAITING_FILE", "ACTIVE", "EXPIRING", "VERIFYING"].includes(order.status) && (
            <section className="card">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-bold">Ringkasan siap salin (untuk kompilasi EA)</h2>
                <CopyButton value={summary} label="Salin semua" />
              </div>
              <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-900 p-4 text-xs leading-relaxed text-slate-100">{summary}</pre>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
                Nomor akun saja: <code className="rounded bg-slate-100 px-1.5 py-0.5">{accountsOnly}</code>
                <CopyButton value={accountsOnly} label="Salin" />
                <CopyButton value={preview.endsOn} label="Salin tanggal" />
              </div>
              {!order.endsOn && (
                <p className="mt-2 text-xs text-muted">
                  Tanggal berakhir dihitung jika file diunggah hari ini ({formatTanggal(preview.startsOn)} – {formatTanggal(preview.endsOn)}).
                </p>
              )}
              {order.status !== "VERIFYING" && (
                <AdminForm action={uploadLicenseAction} resetOnSuccess className="mt-5 space-y-3 border-t border-slate-200 pt-5">
                  <input type="hidden" name="orderId" value={order.id} />
                  <h3 className="font-semibold">
                    {order.status === "AWAITING_FILE" ? "Unggah file EA & aktifkan lisensi" : "Unggah file EA versi baru"}
                  </h3>
                  <p className="text-xs text-muted">
                    {order.status === "AWAITING_FILE"
                      ? "Setelah diunggah, status menjadi Aktif, masa aktif dihitung, dan member menerima email."
                      : "Versi lama akan diarsipkan dan tidak bisa diunduh lagi. Masa aktif tidak berubah."}
                  </p>
                  <input
                    type="file"
                    name="file"
                    accept={order.product.platform === "MT5" ? ".ex5" : ".ex4"}
                    required
                    className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-4 file:py-2 file:text-sm file:font-semibold"
                  />
                  {order.status !== "AWAITING_FILE" && (
                    <input name="note" className="input" placeholder="Catatan (mis. koreksi server akun)" maxLength={300} />
                  )}
                  <SubmitButton>{order.status === "AWAITING_FILE" ? "Unggah & aktifkan" : "Unggah versi baru"}</SubmitButton>
                </AdminForm>
              )}
            </section>
          )}

          {/* Riwayat file lisensi */}
          {order.licenseFiles.length > 0 && (
            <section className="card">
              <h2 className="font-bold">Riwayat file lisensi</h2>
              <ul className="mt-3 divide-y divide-slate-100 text-sm">
                {order.licenseFiles.map((lf) => (
                  <li key={lf.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                    <span>
                      <strong>v{lf.version}</strong> · {lf.fileName} · {formatWaktuWib(lf.uploadedAt)}
                    </span>
                    <span className="flex items-center gap-3">
                      <span className={`text-xs font-semibold ${lf.isActive ? "text-brand-700" : "text-muted"}`}>
                        {lf.isActive ? "Aktif" : "Arsip"}
                      </span>
                      <a href={`/api/download/${order.id}?file=${lf.id}`} className="text-xs font-semibold text-brand-700 underline">
                        Unduh
                      </a>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Akun */}
          <section className="card">
            <h2 className="font-bold">Akun ({order.accounts.length})</h2>
            <table className="mt-3 w-full text-sm">
              <thead className="text-left text-xs text-muted">
                <tr>
                  <th className="pb-2 font-medium">Nomor</th>
                  <th className="pb-2 font-medium">Server</th>
                  <th className="pb-2 font-medium">Status IB</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {order.accounts.map((a) => {
                  const ib = ibOf(a.accountNumber);
                  const verified = ib.find((r) => r.verifiedAt);
                  return (
                    <tr key={a.id}>
                      <td className="py-2 font-mono">{a.accountNumber}</td>
                      <td className="py-2">{a.server}</td>
                      <td className="py-2 text-xs">
                        {verified ? (
                          <span className="text-brand-700">✓ Terverifikasi ({verified.broker.name})</span>
                        ) : ib.length ? (
                          <span className="text-amber-700">Dilaporkan member ({ib.map((r) => r.broker.name).join(", ")}), belum diverifikasi</span>
                        ) : (
                          <span className="text-muted">Belum tercatat</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>

          {/* Bukti pembayaran */}
          {proofs.length > 0 && (
            <section className="card">
              <h2 className="font-bold">Pembayaran</h2>
              <ul className="mt-3 space-y-4">
                {proofs.map((p) => (
                  <li key={p.id} className="rounded-lg border border-slate-200 p-3">
                    <div className="flex flex-wrap justify-between gap-2 text-sm">
                      <span>
                        {formatRupiah(p.amount)} · {formatWaktuWib(p.createdAt)}
                      </span>
                      <span className="font-semibold">{p.status === "PENDING" ? "Menunggu" : p.status === "APPROVED" ? "Disetujui" : "Ditolak"}</span>
                    </div>
                    {p.note && <p className="mt-1 text-xs text-muted">Catatan: {p.note}</p>}
                    {p.url ? (
                      p.isPdf ? (
                        <a href={p.url} target="_blank" rel="noopener" className="btn-outline mt-3">Buka bukti (PDF)</a>
                      ) : (
                        <a href={p.url} target="_blank" rel="noopener" className="mt-3 block">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={p.url} alt="Bukti transfer" className="max-h-96 rounded border border-slate-200" />
                        </a>
                      )
                    ) : (
                      p.proofKey && <p className="mt-2 text-xs text-red-600">Bukti tidak bisa dimuat (cek konfigurasi R2).</p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Kolom kanan: member & info */}
        <aside className="space-y-6">
          <section className="card text-sm">
            <h2 className="font-bold">Member</h2>
            <p className="mt-2 font-semibold">{order.user.name}</p>
            <p className="text-muted">{order.user.email}</p>
            {waLink && (
              <a href={waLink} target="_blank" rel="noopener" className="btn-outline mt-3 w-full">
                WhatsApp {order.user.whatsapp}
              </a>
            )}
          </section>
          <section className="card text-sm">
            <h2 className="font-bold">Info</h2>
            <dl className="mt-2 space-y-1.5">
              {order.payDeadline && (
                <div className="flex justify-between gap-2"><dt className="text-muted">Batas bayar</dt><dd>{formatWaktuWib(order.payDeadline)}</dd></div>
              )}
              {order.startsOn && (
                <div className="flex justify-between gap-2"><dt className="text-muted">Mulai</dt><dd>{formatTanggal(dbDateToPlain(order.startsOn))}</dd></div>
              )}
              {order.endsOn && (
                <div className="flex justify-between gap-2"><dt className="text-muted">Berakhir</dt><dd>{formatTanggal(dbDateToPlain(order.endsOn))}</dd></div>
              )}
              {order.rejectReason && (
                <div><dt className="text-muted">Alasan ditolak</dt><dd>{order.rejectReason}</dd></div>
              )}
              <div className="flex justify-between gap-2"><dt className="text-muted">File lisensi</dt><dd>{order.licenseFiles.length} versi</dd></div>
            </dl>
          </section>
        </aside>
      </div>
    </div>
  );
}
