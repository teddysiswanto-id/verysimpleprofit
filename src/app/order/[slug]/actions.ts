"use server";

import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth/session";
import { orderFormSchema } from "@/lib/domain/validation";
import { createOrder, OrderError } from "@/lib/services/orders";

export type CreateOrderResult = { error?: string; fieldErrors?: Record<string, string> };

export async function createOrderAction(payload: unknown): Promise<CreateOrderResult> {
  const user = await currentUser();
  if (!user) return { error: "Sesi login berakhir. Silakan masuk lagi." };
  if (!user.whatsapp) return { error: "Lengkapi nomor WhatsApp di profil terlebih dahulu." };

  const parsed = orderFormSchema.safeParse(payload);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[i.path.join(".")] ??= i.message;
    return { error: "Periksa kembali isian Anda.", fieldErrors };
  }

  let orderId: string;
  try {
    const order = await createOrder({ ...parsed.data, userId: user.id });
    orderId = order.id;
  } catch (err) {
    if (err instanceof OrderError) return { error: err.message };
    console.error("[order] gagal membuat order", err);
    return { error: "Order gagal dibuat. Silakan coba lagi." };
  }
  redirect(`/member/pesanan/${orderId}?baru=1`);
}
