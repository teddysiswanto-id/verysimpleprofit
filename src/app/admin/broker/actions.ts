"use server";

import { revalidatePath } from "next/cache";
import type { AdminActionState } from "@/components/admin/admin-form";
import { f } from "@/lib/admin/form";
import { revalidatePublic } from "@/lib/admin/revalidate";
import { audit } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db";

export async function saveBrokerAction(_p: AdminActionState, form: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const id = f.opt(form, "id");
  const name = f.str(form, "name", 60);
  const ibLink = f.str(form, "ibLink", 1000);
  if (!name) return { error: "Nama broker wajib diisi." };
  if (!/^https?:\/\//.test(ibLink)) return { error: "Link IB harus diawali https://" };

  const clash = await db.broker.findFirst({ where: { name: { equals: name, mode: "insensitive" }, ...(id ? { NOT: { id } } : {}) } });
  if (clash) return { error: `Broker "${name}" sudah ada.` };

  const data = { name, ibLink, isActive: f.bool(form, "isActive"), sortOrder: f.int(form, "sortOrder") ?? 0 };
  const b = id ? await db.broker.update({ where: { id }, data }) : await db.broker.create({ data: { ...data, isActive: true } });
  await audit(admin.id, id ? "broker.update" : "broker.create", "broker", b.id, data);
  revalidatePath("/admin/broker");
  revalidatePublic();
  return { ok: true, message: id ? "Broker disimpan." : "Broker ditambahkan." };
}

/** Tandai akun dari formulir "Saya sudah follow" sebagai terverifikasi IB (atau hapus jika tidak valid). */
export async function decideIbAccountAction(_p: AdminActionState, form: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const id = f.str(form, "id");
  const decision = f.str(form, "decision");
  if (decision === "verify") {
    await db.ibAccount.update({ where: { id }, data: { verifiedAt: new Date(), verifiedBy: admin.id } });
    await audit(admin.id, "ib.verify", "ib_account", id);
  } else if (decision === "delete") {
    await db.ibAccount.delete({ where: { id } });
    await audit(admin.id, "ib.delete", "ib_account", id);
  }
  revalidatePath("/admin/broker");
  revalidatePath("/admin");
  return { ok: true };
}

/** Tambah akun IB terverifikasi secara manual (mis. dari laporan portal IB broker). */
export async function addIbAccountAction(_p: AdminActionState, form: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const brokerId = f.str(form, "brokerId");
  const numbers = f
    .str(form, "accountNumbers")
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!brokerId) return { error: "Pilih broker." };
  const bad = numbers.filter((n) => !/^\d{4,15}$/.test(n));
  if (!numbers.length || bad.length) return { error: bad.length ? `Nomor tidak valid: ${bad.join(", ")}` : "Isi nomor akun." };

  const now = new Date();
  for (const accountNumber of numbers) {
    await db.ibAccount.upsert({
      where: { brokerId_accountNumber: { brokerId, accountNumber } },
      create: { brokerId, accountNumber, source: "ADMIN", verifiedAt: now, verifiedBy: admin.id },
      update: { verifiedAt: now, verifiedBy: admin.id },
    });
  }
  await audit(admin.id, "ib.add", "broker", brokerId, { count: numbers.length });
  revalidatePath("/admin/broker");
  return { ok: true, message: `${numbers.length} akun ditandai terverifikasi IB.` };
}
