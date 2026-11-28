"use server";

import { redirect } from "next/navigation";
import type { Platform, ProductStatus, ProductType } from "@prisma/client";
import type { AdminActionState } from "@/components/admin/admin-form";
import { f, imageFromForm } from "@/lib/admin/form";
import { revalidatePublic } from "@/lib/admin/revalidate";
import { audit } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { parseDurations } from "@/lib/domain/admin-parse";
import { slugify } from "@/lib/domain/validation";

const STATUSES: ProductStatus[] = ["ACTIVE", "INACTIVE", "COMING_SOON"];

export async function saveProductAction(_p: AdminActionState, form: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const id = f.opt(form, "id");
  const type = (f.str(form, "type") === "COPYTRADE" ? "COPYTRADE" : "EA") as ProductType;
  const name = f.str(form, "name", 120);
  const slug = slugify(f.str(form, "slug") || name);
  const status = (STATUSES.includes(f.str(form, "status") as ProductStatus) ? f.str(form, "status") : "ACTIVE") as ProductStatus;

  if (!name) return { error: "Nama produk wajib diisi." };
  if (!slug) return { error: "Slug tidak valid." };
  const shortDesc = f.str(form, "shortDesc", 300);
  if (!shortDesc) return { error: "Deskripsi singkat wajib diisi." };

  const clash = await db.product.findFirst({ where: { slug, ...(id ? { NOT: { id } } : {}) } });
  if (clash) return { error: `Slug "${slug}" sudah dipakai produk lain.` };

  let imageUrl: string | null;
  try {
    imageUrl = await imageFromForm(form, "imageFile", "imageUrl");
  } catch (e) {
    return { error: (e as Error).message };
  }

  const base = {
    type,
    name,
    slug,
    shortDesc,
    body: f.str(form, "body", 20_000),
    imageUrl,
    status,
    sortOrder: f.int(form, "sortOrder") ?? 0,
  };

  let durations: { months: number; discountPercent: number }[] = [];
  let eaData = {};
  let copyData = {};
  let brokerIds: string[] = [];

  if (type === "EA") {
    const priceIb = f.int(form, "priceIb");
    const priceNonIb = f.int(form, "priceNonIb");
    if (!priceIb || !priceNonIb || priceIb < 0 || priceNonIb < 0) return { error: "Harga Under IB dan Non-IB wajib diisi." };
    try {
      durations = parseDurations(f.str(form, "durations"));
    } catch (e) {
      return { error: (e as Error).message };
    }
    eaData = {
      platform: (f.str(form, "platform") === "MT5" ? "MT5" : "MT4") as Platform,
      priceIb,
      priceNonIb,
      minCapital: f.int(form, "minCapital"),
      brokerId: null,
      copytradeLink: null,
      instructions: null,
      feeNote: null,
    };
    brokerIds = form.getAll("brokerIds").map(String).filter(Boolean);
  } else {
    const brokerId = f.opt(form, "brokerId");
    if (!brokerId) return { error: "Pilih broker untuk copytrade." };
    const link = f.opt(form, "copytradeLink", 1000);
    if (link && !/^https?:\/\//.test(link)) return { error: "Link strategi harus diawali https://" };
    copyData = {
      brokerId,
      copytradeLink: link,
      instructions: f.opt(form, "instructions", 5000),
      feeNote: f.opt(form, "feeNote", 1000),
      platform: null,
      priceIb: null,
      priceNonIb: null,
      minCapital: null,
    };
  }

  const data = { ...base, ...eaData, ...copyData };
  const saved = await db.$transaction(async (tx) => {
    const p = id ? await tx.product.update({ where: { id }, data }) : await tx.product.create({ data });
    if (type === "EA") {
      // Durasi: hapus yang tidak dipakai, upsert sisanya (order lama tidak terpengaruh karena harga tersimpan di order).
      await tx.productDuration.deleteMany({ where: { productId: p.id, months: { notIn: durations.map((d) => d.months) } } });
      for (const d of durations) {
        await tx.productDuration.upsert({
          where: { productId_months: { productId: p.id, months: d.months } },
          create: { productId: p.id, ...d },
          update: { discountPercent: d.discountPercent },
        });
      }
      await tx.productBroker.deleteMany({ where: { productId: p.id } });
      if (brokerIds.length) {
        await tx.productBroker.createMany({ data: brokerIds.map((brokerId) => ({ productId: p.id, brokerId })), skipDuplicates: true });
      }
    }
    return p;
  });

  await audit(admin.id, id ? "product.update" : "product.create", "product", saved.id, { name, status });
  revalidatePublic();
  if (!id) redirect(`/admin/produk/${saved.id}?baru=1`);
  return { ok: true, message: "Produk disimpan. Halaman publik sudah diperbarui." };
}
