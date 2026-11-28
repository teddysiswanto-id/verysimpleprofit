import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { formatRupiah } from "@/lib/domain/pricing";

export const metadata: Metadata = { title: "Produk" };

const STATUS_LABEL = { ACTIVE: "Aktif", INACTIVE: "Nonaktif", COMING_SOON: "Segera Hadir" } as const;

export default async function AdminProdukPage() {
  await requireAdmin();
  const products = await db.product.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { broker: true, _count: { select: { orders: true } } },
  });

  return (
    <>
      <PageHeader
        title="Produk"
        description="Produk nonaktif disembunyikan dari situs; order lama tetap tersimpan."
        actions={<Link href="/admin/produk/baru" className="btn-primary">+ Produk baru</Link>}
      />
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-slate-50 text-left text-xs text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">#</th>
              <th className="px-4 py-3 font-medium">Produk</th>
              <th className="px-4 py-3 font-medium">Harga IB / Non-IB</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Order</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-muted">{p.sortOrder}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/produk/${p.id}`} className="font-semibold text-brand-700 hover:underline">{p.name}</Link>
                  <div className="text-xs text-muted">
                    {p.type === "EA" ? `EA · ${p.platform}` : `Copytrade · ${p.broker?.name ?? "-"}`} · /{p.slug}
                  </div>
                </td>
                <td className="px-4 py-3 tabular-nums">
                  {p.type === "EA" && p.priceIb != null && p.priceNonIb != null
                    ? `${formatRupiah(p.priceIb)} / ${formatRupiah(p.priceNonIb)}`
                    : "-"}
                </td>
                <td className="px-4 py-3">{STATUS_LABEL[p.status]}</td>
                <td className="px-4 py-3 text-right tabular-nums">{p._count.orders}</td>
              </tr>
            ))}
            {!products.length && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted">Belum ada produk.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
