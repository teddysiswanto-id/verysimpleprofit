"use client";

import { useActionState, useState } from "react";
import { uploadProofAction, type ProofState } from "./actions";

const MAX = 5 * 1024 * 1024;

export function ProofUpload({ orderId }: { orderId: string }) {
  const [state, action, pending] = useActionState<ProofState, FormData>(uploadProofAction, {});
  const [clientError, setClientError] = useState<string | null>(null);

  return (
    <form
      action={action}
      className="mt-3 space-y-3"
      onSubmit={(e) => {
        const input = e.currentTarget.elements.namedItem("proof") as HTMLInputElement;
        const f = input.files?.[0];
        if (!f) {
          e.preventDefault();
          setClientError("Pilih file bukti transfer terlebih dahulu.");
        } else if (f.size > MAX) {
          e.preventDefault();
          setClientError("Ukuran file maksimal 5 MB.");
        } else {
          setClientError(null);
        }
      }}
    >
      <input type="hidden" name="orderId" value={orderId} />
      <input
        type="file"
        name="proof"
        accept="image/jpeg,image/png,image/webp,application/pdf"
        className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-4 file:py-2 file:text-sm file:font-semibold hover:file:bg-slate-200"
      />
      <p className="text-xs text-muted">JPG, PNG, WEBP, atau PDF. Maksimal 5 MB.</p>
      {(clientError || state.error) && <p className="text-sm text-red-600">{clientError ?? state.error}</p>}
      <button className="btn-primary w-full sm:w-auto" disabled={pending}>
        {pending ? "Mengunggah…" : "Kirim bukti pembayaran"}
      </button>
    </form>
  );
}
