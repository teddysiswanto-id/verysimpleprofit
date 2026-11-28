import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { RiskDisclaimer } from "@/components/risk-disclaimer";
import { requireUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { OrderForm } from "./order-form";

export const metadata: Metadata = { title: "Order EA", robots: { index: false } };

export default async function OrderPage(props: PageProps<"/order/[slug]">) {
  const { slug } = await props.params;
  const sp = await props.searchParams;
  await requireUser(`/order/${slug}`);

  const product = await db.product.findFirst({
    where: { slug, type: "EA", status: "ACTIVE" },
    include: {
      durations: { orderBy: { months: "asc" } },
      brokers: { include: { broker: true }, where: { broker: { isActive: true } } },
    },
  });
  if (!product || product.priceIb == null || product.priceNonIb == null || !product.durations.length) notFound();

  const ibParam = typeof sp.ib === "string" ? sp.ib : undefined;

  return (
    <>
      <SiteHeader />
      <main className="container-page max-w-3xl py-10">
        <nav className="text-sm text-muted">
          <Link href={`/produk/${product.slug}`} className="hover:underline">{product.name}</Link> / Order
        </nav>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Order {product.name}</h1>
        <p className="mt-2 text-sm text-muted">
          Satu order berlaku untuk satu status IB dan satu durasi. Akun dengan status IB berbeda dibuat di order terpisah.
        </p>
        <OrderForm
          product={{
            id: product.id,
            name: product.name,
            platform: product.platform ?? "MT4",
            priceIb: product.priceIb,
            priceNonIb: product.priceNonIb,
            durations: product.durations.map((d) => ({ months: d.months, discountPercent: d.discountPercent })),
            brokers: product.brokers.map((b) => ({ name: b.broker.name, ibLink: b.broker.ibLink })),
          }}
          initialIb={ibParam === "UNDER_IB" || ibParam === "NON_IB" ? ibParam : undefined}
        />
        <RiskDisclaimer className="mt-8" />
      </main>
    </>
  );
}
