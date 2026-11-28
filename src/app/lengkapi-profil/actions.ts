"use server";

import { redirect } from "next/navigation";
import { currentUser, safeNext } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { normalizeWhatsapp } from "@/lib/domain/validation";

export type ProfileState = { error?: string };

export async function saveProfile(_prev: ProfileState, form: FormData): Promise<ProfileState> {
  const user = await currentUser();
  if (!user) redirect("/masuk");

  const name = String(form.get("name") ?? "").trim().slice(0, 100);
  const whatsapp = normalizeWhatsapp(String(form.get("whatsapp") ?? ""));
  if (!name) return { error: "Nama wajib diisi" };
  if (!whatsapp) return { error: "Nomor WhatsApp tidak valid. Contoh: 081234567890" };

  await db.user.update({ where: { id: user.id }, data: { name, whatsapp } });
  redirect(safeNext(String(form.get("next") ?? "")));
}
