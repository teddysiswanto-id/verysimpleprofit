import type { Metadata } from "next";
import { ProductCard } from "@/components/product-card";
import { getCatalog } from "@/lib/queries/public";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Produk: Sewa EA & Copytrade",
  description: "Daftar EA MT4/MT5 yang bisa disewa per bulan dan strategi copytrade di broker resmi.",
  alternates: { canonical: "/produk" },
};

export default async function ProdukPage() {
  const products = await getCatalog();
  const ea = products.filter((p) => p.type === "EA");
  const copy = products.filter((p) => p.type === "COPYTRADE");

  return (
    <div className="container-page py-12">
      <h1 className="text-3xl font-bold">Produk</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Sewa EA untuk akun MetaTrader Anda sendiri, atau ikuti strategi kami lewat platform copytrade broker.
      </p>

      <section className="mt-10">
        <h2 className="text-xl font-bold">EA Sewa</h2>
        {ea.length ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ea.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted">Belum ada EA yang tersedia.</p>
        )}
      </section>

      <section className="mt-14">
        <h2 className="text-xl font-bold">Copytrade</h2>
        {copy.length ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {copy.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted">Belum ada strategi copytrade yang tersedia.</p>
        )}
      </section>
    </div>
  );
}
