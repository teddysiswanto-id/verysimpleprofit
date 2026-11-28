import "server-only";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { db } from "../db";

/**
 * Saat `next build` tanpa database (mis. build lokal), kembalikan data kosong agar build tetap jalan.
 * Saat runtime, error tetap dilempar supaya halaman kosong tidak ikut tersimpan di cache ISR.
 */
async function buildSafe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) {
      console.warn("[build] database tidak tersedia, memakai data kosong:", (err as Error).message.split("\n")[0]);
      return fallback;
    }
    throw err;
  }
}

const VISIBLE = { in: ["ACTIVE", "COMING_SOON"] as ("ACTIVE" | "COMING_SOON")[] };

export function getCatalog() {
  return buildSafe(
    () =>
      db.product.findMany({
        where: { status: VISIBLE },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        include: { durations: { orderBy: { months: "asc" } }, broker: true },
      }),
    [],
  );
}

export type CatalogProduct = Awaited<ReturnType<typeof getCatalog>>[number];

export function getProductBySlug(slug: string) {
  return buildSafe(
    () =>
      db.product.findFirst({
        where: { slug, status: VISIBLE },
        include: {
          durations: { orderBy: { months: "asc" } },
          brokers: { include: { broker: true }, where: { broker: { isActive: true } } },
          broker: true,
          results: { where: { isActive: true }, orderBy: { sortOrder: "asc" } },
          monitorAccount: { select: { id: true, platform: true } },
        },
      }),
    null,
  );
}

export type ProductDetail = NonNullable<Awaited<ReturnType<typeof getProductBySlug>>>;

export function getProductSlugs(type: "EA" | "COPYTRADE") {
  return buildSafe(
    () => db.product.findMany({ where: { type, status: VISIBLE }, select: { slug: true, updatedAt: true } }),
    [],
  );
}

export function getLandingData() {
  return buildSafe(
    async () => {
      const [products, testimonials, results, faqs] = await Promise.all([
        db.product.findMany({
          where: { status: VISIBLE },
          orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
          include: { durations: { orderBy: { months: "asc" } }, broker: true },
          take: 6,
        }),
        db.testimonial.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, take: 9 }),
        db.performanceResult.findMany({
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
          include: { product: { select: { name: true, slug: true } } },
          take: 4,
        }),
        db.faq.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
      ]);
      const [monitorCount, wa] = await Promise.all([
        db.monitorAccount.count(),
        db.setting.findUnique({ where: { key: "whatsappAdmin" } }),
      ]);
      const whatsappAdmin = typeof wa?.value === "string" && wa.value ? wa.value : null;
      return { products, testimonials, results, faqs, hasMonitor: monitorCount > 0, whatsappAdmin };
    },
    { products: [], testimonials: [], results: [], faqs: [], hasMonitor: false, whatsappAdmin: null as string | null },
  );
}

export type LandingData = Awaited<ReturnType<typeof getLandingData>>;
export type PerformanceRow = LandingData["results"][number];
