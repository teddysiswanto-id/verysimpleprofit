"use server";

import { revalidatePath } from "next/cache";
import type { AdminActionState } from "@/components/admin/admin-form";
import { f } from "@/lib/admin/form";
import { requireAdmin } from "@/lib/auth/session";
import { approveIb, approvePayment, rejectIb, rejectPayment } from "@/lib/services/admin-orders";
import { uploadLicenseFile } from "@/lib/services/licenses";
import { OrderError } from "@/lib/services/orders";

async function run(orderId: string, fn: () => Promise<void>, okMessage: string): Promise<AdminActionState> {
  try {
    await fn();
  } catch (err) {
    if (err instanceof OrderError) return { error: err.message };
    console.error("[admin/order]", err);
    return { error: "Gagal memproses. Silakan coba lagi." };
  }
  revalidatePath(`/admin/pesanan/${orderId}`);
  revalidatePath("/admin/pesanan");
  revalidatePath("/admin");
  return { ok: true, message: okMessage };
}

export async function approveIbAction(_p: AdminActionState, form: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const id = f.str(form, "orderId");
  const brokerId = f.str(form, "brokerId");
  if (!brokerId) return { error: "Pilih broker tempat akun terdaftar." };
  return run(id, () => approveIb(id, admin.id, brokerId), "IB disetujui. Instruksi pembayaran dikirim ke member.");
}

export async function rejectIbAction(_p: AdminActionState, form: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const id = f.str(form, "orderId");
  const reason = f.str(form, "reason", 500);
  if (!reason) return { error: "Isi alasan penolakan." };
  return run(id, () => rejectIb(id, admin.id, reason), "Order ditolak. Member sudah diberi tahu.");
}

export async function approvePaymentAction(_p: AdminActionState, form: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const id = f.str(form, "orderId");
  return run(id, () => approvePayment(id, admin.id), "Pembayaran disetujui. Status: Menunggu File.");
}

export async function uploadLicenseAction(_p: AdminActionState, form: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const id = f.str(form, "orderId");
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Pilih file EA (.ex4/.ex5)." };
  let msg = "";
  const res = await run(
    id,
    async () => {
      const r = await uploadLicenseFile(id, admin.id, file, f.opt(form, "note", 300) ?? undefined);
      msg = r.activation
        ? `File v${r.version} diunggah. Lisensi aktif ${r.activation.startsOn} s/d ${r.activation.endsOn}. Member sudah diberi email.`
        : `File v${r.version} diunggah. Versi lama diarsipkan. Member sudah diberi email.`;
    },
    "",
  );
  revalidatePath("/member/lisensi");
  return res.ok ? { ok: true, message: msg } : res;
}

export async function rejectPaymentAction(_p: AdminActionState, form: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  const id = f.str(form, "orderId");
  const reason = f.str(form, "reason", 500);
  const mode = f.str(form, "mode") === "reject" ? "reject" : "reupload";
  if (!reason) return { error: "Isi alasan penolakan." };
  return run(id, () => rejectPayment(id, admin.id, reason, mode), "Pembayaran ditolak. Member sudah diberi tahu.");
}
