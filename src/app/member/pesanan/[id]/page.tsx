import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { dbDateToPlain, formatTanggal, formatWaktuWib } from "@/lib/domain/dates";
import { formatRupiah } from "@/lib/domain/pricing";
import { IB_STATUS_LABEL } from "@/lib/domain/types";
import { getSettings } from "@/lib/settings";
import { CopyButton } from "./copy-button";
import { ProofUpload } from "./proof-upload";

export const metadata: Metadata = { title: "Detail Pesanan", robots: { index: false } };

const STEPS = ["Order dibuat", "Pembayaran", "Verifikasi", "File disiapkan", "Aktif"] as const;
const STEP_INDEX: Record<string, number> = {
  VERIFYING_IB: 0,
  UNPAID: 1,
  VERIFYING: 2,
  AWAITING_FILE: 3,
  ACTIVE: 4,
  EXPIRING: 4,
  ENDED: 4,
};

export default async function PesananDetailPage(props: PageProps<"/member/pesanan/[id]">) {
  const { id } = await props.params;
  const sp = await props.searchParams;
  const user = await requireUser(`/member/pesanan/${id}`);

  const order = await db.order.findFirst({
    where: { id, userId: user.id },
    include: {
      product: true,
      accounts: { orderBy: { accountNumber: "asc" } },
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });
  if (!order) notFound();

  const settings = order.status === "UNPAID" ? await getSettings() : null;
  const deadlinePassed = order.payDeadline ? order.payDeadline < new Date() : false;
  const step = STEP_INDEX[order.status];
  const lastPayment = order.payments[0];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/member/pesanan" className="text-sm text-muted hover:underline">← Pesanan saya</Link>

      {sp.baru === "1" && (
        <div className="rounded-lg bg-brand-50 p-4 text-sm text-brand-700">
          Order berhasil dibuat. Detailnya juga sudah kami kirim ke email Anda.
        </div>
      )}

      <div className="card">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">{order.product.name}</h1>
            <p className="mt-1 font-mono text-xs text-muted">{order.number}</p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        {step !== undefined && (
          <ol className="mt-6 grid grid-cols-5 gap-1 text-center text-[11px] sm:text-xs">
            {STEPS.map((s, i) => (
              <li key={s}>
                <div className={`h-1.5 rounded-full ${i <= step ? "bg-brand-500" : "bg-slate-200"}`} />
                <span className={`mt-1.5 block ${i <= step ? "font-semibold text-ink" : "text-muted"}`}>{s}</span>
              </li>
            ))}
          </ol>
        )}
      </div>

      {/* Pesan sesuai status */}
      {order.status === "VERIFYING_IB" && (
        <Notice tone="amber" title="Menunggu verifikasi IB">
          Kami sedang memastikan semua akun terdaftar di bawah IB kami (jam kerja). Instruksi pembayaran akan muncul di
          halaman ini dan dikirim ke email setelah verifikasi selesai.
        </Notice>
      )}
      {order.status === "VERIFYING" && (
        <Notice tone="sky" title="Bukti transfer sedang diverifikasi">
          Bukti dikirim {lastPayment ? formatWaktuWib(lastPayment.createdAt) : ""}. Kami akan memberi kabar lewat email setelah
          pembayaran diverifikasi (biasanya maks. 2 jam pada jam kerja).
        </Notice>
      )}
      {order.status === "AWAITING_FILE" && (
        <Notice tone="sky" title="Pembayaran diterima, file EA sedang disiapkan">
          File akan siap diunduh maksimal 24 jam. Kami akan mengirim email saat file sudah tersedia.
        </Notice>
      )}
      {order.status === "REJECTED" && (
        <Notice tone="red" title="Order ditolak">
          {order.rejectReason || "Silakan hubungi admin untuk informasi lebih lanjut."}
          {order.ibStatus === "UNDER_IB" && (
            <Link href={`/order/${order.product.slug}?ib=NON_IB`} className="mt-2 block font-semibold underline">
              Order ulang dengan harga Non-IB
            </Link>
          )}
        </Notice>
      )}
      {order.status === "EXPIRED" && (
        <Notice tone="slate" title="Order kedaluwarsa">
          Pembayaran tidak diterima sebelum batas waktu.{" "}
          <Link href={`/order/${order.product.slug}`} className="font-semibold underline">Buat order baru</Link>
        </Notice>
      )}
      {(order.status === "ACTIVE" || order.status === "EXPIRING") && order.endsOn && (
        <Notice tone="green" title="Lisensi aktif">
          Berlaku {order.startsOn ? formatTanggal(dbDateToPlain(order.startsOn)) : ""} – {formatTanggal(dbDateToPlain(order.endsOn))}.
          <Link href="/member/lisensi" className="mt-2 block font-semibold underline">Unduh file EA di menu Lisensi</Link>
        </Notice>
      )}

      {/* Instruksi bayar */}
      {order.status === "UNPAID" && settings && (
        <section className="card border-brand-500">
          <h2 className="text-lg font-bold">Instruksi pembayaran</h2>
          <p className="mt-1 text-sm text-muted">Transfer <strong>tepat</strong> sesuai nominal (termasuk 3 digit terakhir) agar mudah diverifikasi.</p>

          <div className="mt-4 rounded-lg bg-slate-50 p-4">
            <p className="text-xs text-muted">Total transfer</p>
            <div className="flex items-center justify-between gap-3">
              <p className="text-3xl font-bold tabular-nums">{formatRupiah(order.total)}</p>
              <CopyButton value={String(order.total)} label="Salin" />
            </div>
            <p className="mt-1 text-xs text-muted">
              {formatRupiah(order.subtotal)} + kode unik <strong>{order.uniqueCode}</strong>
            </p>
          </div>

          <div className="mt-4 space-y-2">
            {settings.banks.length ? (
              settings.banks.map((b) => (
                <div key={b.bank + b.number} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3">
                  <div>
                    <p className="text-xs font-semibold text-muted">{b.bank}</p>
                    <p className="font-mono text-lg font-semibold">{b.number}</p>
                    <p className="text-xs text-muted">a.n. {b.holder}</p>
                  </div>
                  <CopyButton value={b.number.replace(/\s/g, "")} label="Salin" />
                </div>
              ))
            ) : (
              <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Rekening tujuan belum diatur. Silakan hubungi admin.</p>
            )}
          </div>

          {order.payDeadline && (
            <p className={`mt-4 text-sm ${deadlinePassed ? "text-red-600" : "text-slate-700"}`}>
              Batas waktu pembayaran: <strong>{formatWaktuWib(order.payDeadline)}</strong>
              {deadlinePassed && " (sudah lewat)"}
            </p>
          )}

          {!deadlinePassed && (
            <div className="mt-6 border-t border-slate-200 pt-6">
              <h3 className="font-semibold">Sudah transfer? Unggah bukti pembayaran</h3>
              <ProofUpload orderId={order.id} />
            </div>
          )}
        </section>
      )}

      {/* Rincian */}
      <section className="card">
        <h2 className="font-bold">Rincian order</h2>
        <dl className="mt-3 divide-y divide-slate-100 text-sm">
          <Row label="Dibuat" value={formatWaktuWib(order.createdAt)} />
          <Row label="Status IB" value={IB_STATUS_LABEL[order.ibStatus]} />
          <Row label="Durasi" value={`${order.months} bulan`} />
          <Row label="Harga" value={`${formatRupiah(order.pricePerAccount)} × ${order.accountsCount} akun × ${order.months} bulan`} />
          {order.discountPercent > 0 && <Row label="Diskon" value={`${order.discountPercent}%`} />}
          <Row label="Subtotal" value={formatRupiah(order.subtotal)} />
          <Row label="Kode unik" value={String(order.uniqueCode)} />
          <Row label="Total" value={formatRupiah(order.total)} strong />
        </dl>
        <h3 className="mt-6 text-sm font-semibold">Akun ({order.accounts.length})</h3>
        <ul className="mt-2 space-y-1">
          {order.accounts.map((a) => (
            <li key={a.id} className="flex justify-between gap-4 rounded bg-slate-50 px-3 py-2 font-mono text-xs">
              <span>{a.accountNumber}</span>
              <span className="truncate text-muted">{a.server}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-4 py-2.5">
      <dt className="text-muted">{label}</dt>
      <dd className={`text-right ${strong ? "font-bold" : ""}`}>{value}</dd>
    </div>
  );
}

const TONES = {
  amber: "border-amber-200 bg-amber-50 text-amber-900",
  sky: "border-sky-200 bg-sky-50 text-sky-900",
  red: "border-red-200 bg-red-50 text-red-800",
  slate: "border-slate-200 bg-slate-50 text-slate-700",
  green: "border-brand-100 bg-brand-50 text-brand-700",
};

function Notice({ tone, title, children }: { tone: keyof typeof TONES; title: string; children: React.ReactNode }) {
  return (
    <div className={`rounded-xl border p-4 text-sm ${TONES[tone]}`}>
      <p className="font-semibold">{title}</p>
      <div className="mt-1">{children}</div>
    </div>
  );
}
