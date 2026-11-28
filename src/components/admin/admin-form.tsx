"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";

export type AdminActionState = { ok?: boolean; message?: string; error?: string };
type Action = (prev: AdminActionState, form: FormData) => Promise<AdminActionState>;

/**
 * Form admin generik: menampilkan pesan sukses/gagal dari server action.
 * `resetOnSuccess` mengosongkan form setelah berhasil (untuk form "tambah").
 */
export function AdminForm({
  action,
  children,
  className = "space-y-4",
  resetOnSuccess = false,
  confirm,
}: {
  action: Action;
  children: React.ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
  confirm?: string;
}) {
  const [state, formAction] = useActionState<AdminActionState, FormData>(action, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);

  return (
    <form
      ref={ref}
      action={formAction}
      className={className}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {children}
      {state.error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      {state.ok && state.message && <p className="rounded-lg bg-brand-50 p-3 text-sm text-brand-700">{state.message}</p>}
    </form>
  );
}

export function SubmitButton({
  children,
  variant = "primary",
  className = "",
}: {
  children: React.ReactNode;
  variant?: "primary" | "outline" | "danger";
  className?: string;
}) {
  const { pending } = useFormStatus();
  const cls =
    variant === "primary" ? "btn-primary" : variant === "danger" ? "btn bg-red-600 text-white hover:bg-red-700" : "btn-outline";
  return (
    <button type="submit" disabled={pending} className={`${cls} ${className}`}>
      {pending ? "Memproses…" : children}
    </button>
  );
}

export function Field({
  label,
  hint,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="label">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
