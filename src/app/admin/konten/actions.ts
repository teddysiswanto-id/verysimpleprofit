"use server";

import { revalidatePath } from "next/cache";
import type { Prisma, ResultKind } from "@prisma/client";
import type { AdminActionState } from "@/components/admin/admin-form";
import { f, imageFromForm } from "@/lib/admin/form";
import { revalidatePublic } from "@/lib/admin/revalidate";
import { audit } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { parseEquity } from "@/lib/domain/admin-parse";

function done(path: string, msg: string): AdminActionState {
  revalidatePath(path);
  revalidatePublic();
  return { ok: true, message: msg };
}

// ── Testimoni ──
export async function saveTestimonialAction(_p: AdminActionState, form: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const id = f.opt(form, "id");
  const name = f.str(form, "name", 80);
  const quote = f.str(form, "quote", 1000);
  if (!name || !quote) return { error: "Nama dan kutipan wajib diisi." };
  let photoUrl: string | null;
  let screenshotUrl: string | null;
  try {
    photoUrl = await imageFromForm(form, "photoFile", "photoUrl");
    screenshotUrl = await imageFromForm(form, "screenshotFile", "screenshotUrl");
  } catch (e) {
    return { error: (e as Error).message };
  }
  const data = { name, quote, photoUrl, screenshotUrl, isActive: f.bool(form, "isActive"), sortOrder: f.int(form, "sortOrder") ?? 0 };
  const t = id ? await db.testimonial.update({ where: { id }, data }) : await db.testimonial.create({ data });
  await audit(admin.id, id ? "testimonial.update" : "testimonial.create", "testimonial", t.id);
  return done("/admin/konten/testimoni", "Testimoni disimpan.");
}

// ── Hasil backtest / live ──
export async function saveResultAction(_p: AdminActionState, form: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const id = f.opt(form, "id");
  const title = f.str(form, "title", 120);
  const period = f.str(form, "period", 80);
  const nums = {
    profitPct: f.num(form, "profitPct"),
    maxDrawdown: f.num(form, "maxDrawdown"),
    winRate: f.num(form, "winRate"),
    profitFactor: f.num(form, "profitFactor"),
  };
  if (!title || !period) return { error: "Judul dan periode wajib diisi." };
  if (Object.values(nums).some((n) => n == null)) return { error: "Profit, drawdown, win rate, dan profit factor wajib diisi (angka)." };

  let equity: { t: string; v: number }[];
  let screenshotUrl: string | null;
  try {
    equity = parseEquity(f.str(form, "equity", 50_000));
    screenshotUrl = await imageFromForm(form, "screenshotFile", "screenshotUrl");
  } catch (e) {
    return { error: (e as Error).message };
  }

  const data = {
    kind: (f.str(form, "kind") === "LIVE" ? "LIVE" : "BACKTEST") as ResultKind,
    title,
    period,
    profitPct: nums.profitPct!,
    maxDrawdown: nums.maxDrawdown!,
    winRate: nums.winRate!,
    profitFactor: nums.profitFactor!,
    equityJson: equity as unknown as Prisma.InputJsonValue,
    screenshotUrl,
    productId: f.opt(form, "productId"),
    isActive: f.bool(form, "isActive"),
    sortOrder: f.int(form, "sortOrder") ?? 0,
  };
  const r = id ? await db.performanceResult.update({ where: { id }, data }) : await db.performanceResult.create({ data });
  await audit(admin.id, id ? "result.update" : "result.create", "performance_result", r.id);
  return done("/admin/konten/hasil", "Hasil disimpan.");
}

// ── FAQ ──
export async function saveFaqAction(_p: AdminActionState, form: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const id = f.opt(form, "id");
  const question = f.str(form, "question", 300);
  const answer = f.str(form, "answer", 3000);
  if (!question || !answer) return { error: "Pertanyaan dan jawaban wajib diisi." };
  const data = { question, answer, isActive: f.bool(form, "isActive"), sortOrder: f.int(form, "sortOrder") ?? 0 };
  const q = id ? await db.faq.update({ where: { id }, data }) : await db.faq.create({ data });
  await audit(admin.id, id ? "faq.update" : "faq.create", "faq", q.id);
  return done("/admin/konten/faq", "FAQ disimpan.");
}

// ── Hapus (umum) ──
export async function deleteContentAction(_p: AdminActionState, form: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const id = f.str(form, "id");
  const kind = f.str(form, "kind");
  if (kind === "testimonial") await db.testimonial.delete({ where: { id } });
  else if (kind === "result") await db.performanceResult.delete({ where: { id } });
  else if (kind === "faq") await db.faq.delete({ where: { id } });
  else return { error: "Jenis konten tidak dikenal." };
  await audit(admin.id, `${kind}.delete`, kind, id);
  const path = kind === "testimonial" ? "/admin/konten/testimoni" : kind === "result" ? "/admin/konten/hasil" : "/admin/konten/faq";
  return done(path, "Dihapus.");
}
