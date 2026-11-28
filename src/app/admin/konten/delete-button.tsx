"use client";

import { AdminForm, SubmitButton } from "@/components/admin/admin-form";
import { deleteContentAction } from "./actions";

export function DeleteButton({ id, kind }: { id: string; kind: "testimonial" | "result" | "faq" }) {
  return (
    <AdminForm action={deleteContentAction} className="" confirm="Hapus item ini? Tindakan ini tidak bisa dibatalkan.">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="kind" value={kind} />
      <SubmitButton variant="outline" className="px-3 py-1.5 text-xs text-red-600">Hapus</SubmitButton>
    </AdminForm>
  );
}
