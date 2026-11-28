import type { MetadataRoute } from "next";
import { getProductSlugs } from "@/lib/queries/public";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const [ea, copy] = await Promise.all([getProductSlugs("EA"), getProductSlugs("COPYTRADE")]);
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/produk`, changeFrequency: "weekly", priority: 0.9 },
    ...ea.map((p) => ({ url: `${base}/produk/${p.slug}`, lastModified: p.updatedAt, priority: 0.8 })),
    ...copy.map((p) => ({ url: `${base}/copytrade/${p.slug}`, lastModified: p.updatedAt, priority: 0.8 })),
    { url: `${base}/syarat-ketentuan`, priority: 0.2 },
    { url: `${base}/kebijakan-privasi`, priority: 0.2 },
    { url: `${base}/disclaimer`, priority: 0.2 },
  ];
}
