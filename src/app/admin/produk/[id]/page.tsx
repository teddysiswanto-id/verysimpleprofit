import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { formatDurations } from "@/lib/domain/admin-parse";
import { ProductForm } from "../product-form";

export const metadata: Metadata = { title: "Edit Produk" };

export default async function EditProdukPage(props: PageProps<"/admin/produk/[id]">) {
  await requireAdmin();
  const { id } = await props.params;
  const sp = await props.searchParams;
  const [p, brokers] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { durations: { orderBy: { months: "asc" } }, brokers: true } }),
    db.broker.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!p) notFound();

  const publicHref = p.type === "EA" ? `/produk/${p.slug}` : `/copytrade/${p.slug}`;

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/admin/produk" className="text-sm text-muted hover:underline">← Produk</Link>
      <PageHeader
        title={p.name}
        actions={<a href={publicHref} target="_blank" rel="noopener" className="btn-outline">Lihat di situs ↗</a>}
      />
      {sp.baru === "1" && <p className="mb-4 rounded-lg bg-brand-50 p-3 text-sm text-brand-700">Produk dibuat.</p>}
      <ProductForm
        brokers={brokers}
        values={{
          id: p.id,
          type: p.type,
          name: p.name,
          slug: p.slug,
          shortDesc: p.shortDesc,
          body: p.body,
          imageUrl: p.imageUrl,
          status: p.status,
          sortOrder: p.sortOrder,
          platform: p.platform,
          priceIb: p.priceIb,
          priceNonIb: p.priceNonIb,
          minCapital: p.minCapital,
          durations: formatDurations(p.durations),
          brokerIds: p.brokers.map((b) => b.brokerId),
          brokerId: p.brokerId,
          copytradeLink: p.copytradeLink,
          instructions: p.instructions,
          feeNote: p.feeNote,
        }}
      />
    </div>
  );
}
