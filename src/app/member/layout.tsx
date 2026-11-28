import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { requireUser } from "@/lib/auth/session";
import { LogoutButton } from "./logout-button";

const NAV = [
  { href: "/member", label: "Dashboard" },
  { href: "/member/lisensi", label: "Lisensi EA saya" },
  { href: "/member/pesanan", label: "Pesanan saya" },
];

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/member");
  return (
    <>
      <SiteHeader />
      <div className="container-page py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {user.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.photoUrl} alt="" className="size-10 rounded-full" referrerPolicy="no-referrer" />
            ) : (
              <span className="grid size-10 place-items-center rounded-full bg-brand-100 font-bold text-brand-700">{user.name.slice(0, 1)}</span>
            )}
            <div>
              <p className="font-semibold">{user.name}</p>
              <p className="text-xs text-muted">{user.email}</p>
            </div>
          </div>
          <LogoutButton />
        </div>
        <nav className="mt-6 flex gap-1 overflow-x-auto border-b border-slate-200 text-sm font-medium">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="whitespace-nowrap border-b-2 border-transparent px-3 py-2 text-slate-600 hover:border-slate-300 hover:text-ink">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="mt-6">{children}</div>
      </div>
    </>
  );
}
