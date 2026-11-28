import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentUser, safeNext } from "@/lib/auth/session";
import { GoogleSignIn } from "./google-sign-in";

export const metadata: Metadata = { title: "Masuk", robots: { index: false } };

export default async function MasukPage(props: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await props.searchParams;
  const target = safeNext(next);
  const user = await currentUser();
  if (user) redirect(user.whatsapp ? target : `/lengkapi-profil?next=${encodeURIComponent(target)}`);

  return (
    <main className="container-page flex min-h-dvh items-center justify-center py-12">
      <div className="card w-full max-w-sm text-center">
        <h1 className="text-xl font-bold">Masuk</h1>
        <p className="mt-2 text-sm text-muted">Gunakan akun Google Anda untuk order EA dan mengakses member area.</p>
        <div className="mt-6">
          <GoogleSignIn next={target} />
        </div>
        <p className="mt-6 text-xs text-muted">
          Dengan masuk, Anda menyetujui <a className="underline" href="/syarat-ketentuan">Syarat &amp; Ketentuan</a> dan{" "}
          <a className="underline" href="/kebijakan-privasi">Kebijakan Privasi</a>.
        </p>
      </div>
    </main>
  );
}
