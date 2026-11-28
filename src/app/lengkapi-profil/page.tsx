import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentUser, safeNext } from "@/lib/auth/session";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "Lengkapi Profil", robots: { index: false } };

export default async function LengkapiProfilPage(props: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await props.searchParams;
  const target = safeNext(next);
  const user = await currentUser();
  if (!user) redirect(`/masuk?next=${encodeURIComponent(target)}`);
  if (user.whatsapp) redirect(target);

  return (
    <main className="container-page flex min-h-dvh items-center justify-center py-12">
      <div className="card w-full max-w-sm">
        <h1 className="text-xl font-bold">Satu langkah lagi</h1>
        <p className="mt-2 text-sm text-muted">
          Halo {user.name}, lengkapi nomor WhatsApp agar kami bisa menghubungi Anda terkait order dan lisensi.
        </p>
        <ProfileForm name={user.name} next={target} />
      </div>
    </main>
  );
}
