"use server";

import { revalidatePath } from "next/cache";
import type { AdminActionState } from "@/components/admin/admin-form";
import { f } from "@/lib/admin/form";
import { audit } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth/session";
import { parseBanks } from "@/lib/domain/admin-parse";
import { saveSettings } from "@/lib/settings";

export async function saveSettingsAction(_p: AdminActionState, form: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin();
  let banks;
  try {
    banks = parseBanks(f.str(form, "banks"));
  } catch (e) {
    return { error: (e as Error).message };
  }
  const hours = f.int(form, "payDeadlineHours");
  if (!hours || hours < 1 || hours > 168) return { error: "Batas waktu bayar harus 1–168 jam." };
  const adminNotifyEmail = f.str(form, "adminNotifyEmail", 200);
  if (adminNotifyEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminNotifyEmail)) return { error: "Email notifikasi tidak valid." };
  const whatsappAdmin = f.str(form, "whatsappAdmin", 30).replace(/\D/g, "");

  await saveSettings({ banks, payDeadlineHours: hours, adminNotifyEmail, whatsappAdmin });
  await audit(admin.id, "settings.update", "settings", "site", { banks: banks.length, hours });
  revalidatePath("/admin/pengaturan");
  return { ok: true, message: "Pengaturan disimpan." };
}
