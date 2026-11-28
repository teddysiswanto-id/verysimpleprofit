"use client";

import { useActionState } from "react";
import Link from "next/link";
import { submitFollow, type FollowState } from "./actions";

export function FollowForm({ productId, brokerName, next }: { productId: string; brokerName: string; next: string }) {
  const [state, action, pending] = useActionState<FollowState, FormData>(submitFollow, {});

  if (state.ok) {
    return (
      <div className="mt-4 rounded-lg bg-brand-50 p-4 text-sm text-brand-700">
        {state.message}
        <Link href="/member" className="mt-2 block font-semibold underline">Ke member area</Link>
      </div>
    );
  }

  return (
    <form action={action} className="mt-4 space-y-3">
      <input type="hidden" name="productId" value={productId} />
      <div>
        <label className="label">Broker</label>
        <input className="input bg-slate-50" value={brokerName} readOnly tabIndex={-1} />
      </div>
      <div>
        <label className="label" htmlFor="accountNumber">Nomor akun {brokerName}</label>
        <input className="input" id="accountNumber" name="accountNumber" inputMode="numeric" pattern="\d{4,15}" required placeholder="mis. 12345678" />
      </div>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.needLogin ? (
        <Link href={`/masuk?next=${encodeURIComponent(next)}`} className="btn-primary w-full">
          Masuk untuk mengirim
        </Link>
      ) : (
        <button className="btn-primary w-full" disabled={pending}>
          {pending ? "Mengirim…" : "Kirim konfirmasi"}
        </button>
      )}
      <p className="text-xs text-muted">Perlu login dengan Google.</p>
    </form>
  );
}
