"use client";

import { useActionState } from "react";
import { saveProfile, type ProfileState } from "./actions";

export function ProfileForm({ name, next }: { name: string; next: string }) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(saveProfile, {});
  return (
    <form action={action} className="mt-6 space-y-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label className="label" htmlFor="name">Nama</label>
        <input className="input" id="name" name="name" defaultValue={name} required maxLength={100} />
      </div>
      <div>
        <label className="label" htmlFor="whatsapp">Nomor WhatsApp</label>
        <input className="input" id="whatsapp" name="whatsapp" inputMode="tel" placeholder="0812xxxxxxxx" required />
      </div>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button className="btn-primary w-full" disabled={pending}>
        {pending ? "Menyimpan…" : "Simpan & lanjutkan"}
      </button>
    </form>
  );
}
