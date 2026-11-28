import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { ProductForm } from "../product-form";

export const metadata: Metadata = { title: "Produk Baru" };

export default async function ProdukBaruPage() {
  await requireAdmin();
  const brokers = await db.broker.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true } });
  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/admin/produk" className="text-sm text-muted hover:underline">← Produk</Link>
      <PageHeader title="Produk baru" />
      <ProductForm
        brokers={brokers}
        values={{
          type: "EA",
          name: "",
          slug: "",
          shortDesc: "",
          body: "",
          imageUrl: null,
          status: "ACTIVE",
          sortOrder: 0,
          platform: "MT4",
          priceIb: null,
          priceNonIb: null,
          minCapital: null,
          durations: "",
          brokerIds: [],
          brokerId: null,
          copytradeLink: null,
          instructions: null,
          feeNote: null,
        }}
      />
    </div>
  );
}
