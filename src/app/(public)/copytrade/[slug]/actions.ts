"use server";

import { currentUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { accountSchema } from "@/lib/domain/validation";

export type FollowState = { ok?: boolean; message?: string; error?: string; needLogin?: boolean };

/** Formulir "Saya sudah follow": catat nomor akun sebagai calon akun Under IB (diverifikasi admin). */
export async function submitFollow(_prev: FollowState, form: FormData): Promise<FollowState> {
  const user = await currentUser();
  if (!user) return { needLogin: true, error: "Silakan masuk terlebih dahulu." };

  const parsed = accountSchema.shape.accountNumber.safeParse(String(form.get("accountNumber") ?? ""));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const accountNumber = parsed.data;

  const product = await db.product.findFirst({
    where: { id: String(form.get("productId") ?? ""), type: "COPYTRADE", status: "ACTIVE" },
    select: { brokerId: true },
  });
  if (!product?.brokerId) return { error: "Produk tidak ditemukan." };

  const existing = await db.ibAccount.findUnique({
    where: { brokerId_accountNumber: { brokerId: product.brokerId, accountNumber } },
  });
  if (existing) {
    if (existing.userId && existing.userId !== user.id) {
      return { error: "Nomor akun ini sudah didaftarkan pengguna lain. Hubungi admin jika ini akun Anda." };
    }
    if (!existing.userId) {
      await db.ibAccount.update({ where: { id: existing.id }, data: { userId: user.id } });
    }
    return {
      ok: true,
      message: existing.verifiedAt
        ? "Akun ini sudah terverifikasi Under IB."
        : "Akun ini sudah tercatat dan sedang menunggu verifikasi admin.",
    };
  }

  await db.ibAccount.create({
    data: { brokerId: product.brokerId, accountNumber, userId: user.id, source: "FOLLOW_FORM" },
  });
  return { ok: true, message: "Terima kasih! Nomor akun Anda tercatat dan akan diverifikasi admin (jam kerja)." };
}
