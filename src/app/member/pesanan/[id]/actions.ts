"use server";

import { revalidatePath } from "next/cache";
import { currentUser } from "@/lib/auth/session";
import { attachPaymentProof, OrderError } from "@/lib/services/orders";

export type ProofState = { error?: string };

export async function uploadProofAction(_prev: ProofState, form: FormData): Promise<ProofState> {
  const user = await currentUser();
  if (!user) return { error: "Sesi login berakhir. Silakan masuk lagi." };

  const orderId = String(form.get("orderId") ?? "");
  const file = form.get("proof");
  if (!(file instanceof File) || file.size === 0) return { error: "Pilih file bukti transfer terlebih dahulu." };

  try {
    await attachPaymentProof(orderId, user.id, file);
  } catch (err) {
    if (err instanceof OrderError) return { error: err.message };
    console.error("[proof] gagal mengunggah", err);
    return { error: "Gagal mengunggah. Silakan coba lagi." };
  }
  revalidatePath(`/member/pesanan/${orderId}`);
  return {};
}
