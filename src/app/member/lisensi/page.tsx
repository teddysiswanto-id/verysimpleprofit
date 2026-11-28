import type { Metadata } from "next";
import Link from "next/link";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { dbDateToPlain, formatTanggal, todayWib } from "@/lib/domain/dates";
import { daysLeft } from "@/lib/domain/license";
import { IB_STATUS_LABEL } from "@/lib/domain/types";

export const metadata: Metadata = { title: "Lisensi EA Saya", robots: { index: false } };

export default async function LisensiPage() {
  const user = await requireUser("/member/lisensi");
  const orders = await db.order.findMany({
    where: { userId: user.id, status: { in: ["AWAITING_FILE", "ACTIVE", "EXPIRING", "ENDED"] } },
    include: {
      product: true,
      accounts: { orderBy: { accountNumber: "asc" } },
      licenseFiles: { where: { isActive: true }, select: { version: true, uploadedAt: true } },
      renewals: { where: { status: { in: ["ACTIVE", "EXPIRING", "AWAITING_FILE", "VERIFYING", "UNPAID"] } }, select: { id: true, number: true, status: true } },
    },
    orderBy: [{ status: "asc" }, { endsOn: "asc" }],
  });
  const today = todayWib();

  if (!orders.length) {
    return (
      <div className="card text-sm text-muted">
        Belum ada lisensi. <Link href="/produk" className="font-semibold text-brand-700 underline">Lihat produk</Link>
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {orders.map((o) => {
        const running = o.status === "ACTIVE" || o.status === "EXPIRING";
        const ends = o.endsOn ? dbDateToPlain(o.endsOn) : null;
        const file = o.licenseFiles[0];
        const renewal = o.renewals[0];
        return (
          <li key={o.id} className="card">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-bold">{o.product.name}</p>
                <p className="text-xs text-muted">
                  <Link href={`/member/pesanan/${o.id}`} className="font-mono hover:underline">{o.number}</Link> · {IB_STATUS_LABEL[o.ibStatus]}
                </p>
              </div>
              <OrderStatusBadge status={o.status} />
            </div>

            {ends && (
              <div className="mt-4 flex flex-wrap items-end gap-x-8 gap-y-2">
                <div>
                  <p className="text-xs text-muted">Berlaku sampai</p>
                  <p className="font-semibold">{formatTanggal(ends)}</p>
                </div>
                {running && (
                  <div>
                    <p className="text-xs text-muted">Sisa</p>
                    <p className="font-semibold">{daysLeft(today, ends)} hari</p>
                  </div>
                )}
              </div>
            )}

            <div className="mt-4">
              <p className="text-xs text-muted">Akun ({o.accounts.length})</p>
              <ul className="mt-1 flex flex-wrap gap-2">
                {o.accounts.map((a) => (
                  <li key={a.id} className="rounded bg-slate-50 px-2.5 py-1 font-mono text-xs" title={a.server}>
                    {a.accountNumber}
                  </li>
                ))}
              </ul>
            </div>

            {renewal && (
              <p className="mt-4 rounded-lg bg-sky-50 p-3 text-xs text-sky-900">
                Perpanjangan <Link href={`/member/pesanan/${renewal.id}`} className="font-mono underline">{renewal.number}</Link> sedang diproses / sudah aktif.
                File terbaru tersedia di order perpanjangan.
              </p>
            )}

            <div className="mt-5 flex flex-wrap gap-2">
              {o.status === "AWAITING_FILE" && <p className="text-sm text-muted">File sedang disiapkan (maks. 24 jam).</p>}
              {running && file && (
                <a href={`/api/download/${o.id}`} className="btn-primary">
                  Unduh EA (v{file.version})
                </a>
              )}
              {running && !file && !renewal && <p className="text-sm text-muted">File sedang diperbarui admin.</p>}
              {(running || o.status === "ENDED") && o.product.status === "ACTIVE" && (
                <Link href={`/order/${o.product.slug}?ib=${o.ibStatus}`} className="btn-outline">
                  Tambah akun
                </Link>
              )}
            </div>
            {running && file && (
              <p className="mt-2 text-xs text-muted">Link unduhan berlaku 10 menit. Pasang file di folder MQL{o.product.platform === "MT5" ? "5" : "4"}/Experts.</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
