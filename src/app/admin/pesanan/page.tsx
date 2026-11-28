import type { Metadata } from "next";
import Link from "next/link";
import type { OrderStatus, Prisma } from "@prisma/client";
import { PageHeader } from "@/components/admin/page-header";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { formatWaktuWib } from "@/lib/domain/dates";
import { formatRupiah } from "@/lib/domain/pricing";
import { IB_STATUS_LABEL, ORDER_STATUS_LABEL } from "@/lib/domain/types";

export const metadata: Metadata = { title: "Pesanan" };

const FILTERS: (OrderStatus | "ALL")[] = [
  "ALL",
  "VERIFYING_IB",
  "UNPAID",
  "VERIFYING",
  "AWAITING_FILE",
  "ACTIVE",
  "EXPIRING",
  "ENDED",
  "EXPIRED",
  "REJECTED",
];

export default async function AdminPesananPage(props: PageProps<"/admin/pesanan">) {
  await requireAdmin();
  const sp = await props.searchParams;
  const status = typeof sp.status === "string" && FILTERS.includes(sp.status as OrderStatus) ? (sp.status as OrderStatus | "ALL") : "ALL";
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";

  const where: Prisma.OrderWhereInput = {
    ...(status !== "ALL" ? { status } : {}),
    ...(q
      ? {
          OR: [
            { number: { contains: q, mode: "insensitive" } },
            { user: { email: { contains: q, mode: "insensitive" } } },
            { user: { name: { contains: q, mode: "insensitive" } } },
            { accounts: { some: { accountNumber: { contains: q } } } },
          ],
        }
      : {}),
  };

  const [orders, counts] = await Promise.all([
    db.order.findMany({
      where,
      include: { user: true, product: true, _count: { select: { accounts: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    db.order.groupBy({ by: ["status"], _count: true }),
  ]);
  const countOf = (s: OrderStatus) => counts.find((c) => c.status === s)?._count ?? 0;

  return (
    <>
      <PageHeader title="Pesanan" />
      <div className="mb-4 flex gap-1 overflow-x-auto pb-1 text-sm">
        {FILTERS.map((s) => {
          const active = s === status;
          const href = s === "ALL" ? "/admin/pesanan" : `/admin/pesanan?status=${s}`;
          return (
            <Link
              key={s}
              href={href}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 ${active ? "bg-ink text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"}`}
            >
              {s === "ALL" ? "Semua" : `${ORDER_STATUS_LABEL[s]} (${countOf(s)})`}
            </Link>
          );
        })}
      </div>
      <form className="mb-4 flex gap-2">
        {status !== "ALL" && <input type="hidden" name="status" value={status} />}
        <input name="q" defaultValue={q} placeholder="Cari nomor order, email, nama, atau nomor akun" className="input max-w-md bg-white" />
        <button className="btn-outline">Cari</button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-slate-50 text-left text-xs text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Order</th>
              <th className="px-4 py-3 font-medium">Member</th>
              <th className="px-4 py-3 font-medium">Produk</th>
              <th className="px-4 py-3 text-right font-medium">Total</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link href={`/admin/pesanan/${o.id}`} className="font-mono text-xs font-semibold text-brand-700 hover:underline">
                    {o.number}
                  </Link>
                  <div className="text-xs text-muted">{formatWaktuWib(o.createdAt)}</div>
                </td>
                <td className="px-4 py-3">
                  <div>{o.user.name}</div>
                  <div className="text-xs text-muted">{o.user.email}</div>
                </td>
                <td className="px-4 py-3">
                  <div>{o.product.name}</div>
                  <div className="text-xs text-muted">
                    {IB_STATUS_LABEL[o.ibStatus]} · {o._count.accounts} akun · {o.months} bln
                  </div>
                </td>
                <td className="px-4 py-3 text-right tabular-nums">{formatRupiah(o.total)}</td>
                <td className="px-4 py-3"><OrderStatusBadge status={o.status} /></td>
              </tr>
            ))}
            {!orders.length && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted">Tidak ada pesanan.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
