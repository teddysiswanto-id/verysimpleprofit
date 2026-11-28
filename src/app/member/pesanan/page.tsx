import type { Metadata } from "next";
import Link from "next/link";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { formatWaktuWib } from "@/lib/domain/dates";
import { formatRupiah } from "@/lib/domain/pricing";

export const metadata: Metadata = { title: "Pesanan Saya", robots: { index: false } };

export default async function PesananPage() {
  const user = await requireUser("/member/pesanan");
  const orders = await db.order.findMany({
    where: { userId: user.id },
    include: { product: true, _count: { select: { accounts: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  if (!orders.length) {
    return (
      <div className="card text-sm text-muted">
        Belum ada pesanan. <Link href="/produk" className="font-semibold text-brand-700 underline">Lihat produk</Link>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {orders.map((o) => (
        <li key={o.id}>
          <Link href={`/member/pesanan/${o.id}`} className="card flex flex-col gap-3 hover:border-slate-300 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">{o.product.name}</p>
              <p className="text-xs text-muted">
                {o.number} · {formatWaktuWib(o.createdAt)} · {o._count.accounts} akun · {o.months} bulan
              </p>
            </div>
            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <span className="font-semibold tabular-nums">{formatRupiah(o.total)}</span>
              <OrderStatusBadge status={o.status} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
