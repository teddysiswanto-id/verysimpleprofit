import type { Metadata } from "next";
import Link from "next/link";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { dbDateToPlain, formatTanggal, todayWib } from "@/lib/domain/dates";
import { daysLeft } from "@/lib/domain/license";

export const metadata: Metadata = { title: "Member Area", robots: { index: false } };

export default async function MemberDashboard() {
  const user = await requireUser("/member");
  const [running, pending] = await Promise.all([
    db.order.findMany({
      where: { userId: user.id, status: { in: ["ACTIVE", "EXPIRING"] } },
      include: { product: true, _count: { select: { accounts: true } } },
      orderBy: { endsOn: "asc" },
    }),
    db.order.findMany({
      where: { userId: user.id, status: { in: ["VERIFYING_IB", "UNPAID", "VERIFYING", "AWAITING_FILE"] } },
      include: { product: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  const today = todayWib();

  return (
    <div className="space-y-8">
      {pending.length > 0 && (
        <section>
          <h2 className="font-bold">Perlu perhatian</h2>
          <ul className="mt-3 space-y-2">
            {pending.map((o) => (
              <li key={o.id}>
                <Link href={`/member/pesanan/${o.id}`} className="card flex items-center justify-between gap-4 hover:border-slate-300">
                  <div>
                    <p className="font-semibold">{o.product.name}</p>
                    <p className="text-xs text-muted">{o.number}</p>
                  </div>
                  <OrderStatusBadge status={o.status} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="font-bold">Lisensi aktif</h2>
        {running.length ? (
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {running.map((o) => {
              const ends = dbDateToPlain(o.endsOn!);
              const left = daysLeft(today, ends);
              return (
                <li key={o.id} className="card">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{o.product.name}</p>
                      <p className="text-xs text-muted">{o._count.accounts} akun · berakhir {formatTanggal(ends)}</p>
                    </div>
                    <OrderStatusBadge status={o.status} />
                  </div>
                  <p className="mt-4 text-3xl font-bold tabular-nums">
                    {left}
                    <span className="ml-1 text-sm font-medium text-muted">hari lagi</span>
                  </p>
                  <Link href={`/member/pesanan/${o.id}`} className="btn-outline mt-4 w-full">Detail</Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="card mt-3 text-sm text-muted">
            Belum ada lisensi aktif. <Link href="/produk" className="font-semibold text-brand-700 underline">Lihat produk</Link>
          </div>
        )}
      </section>
    </div>
  );
}
