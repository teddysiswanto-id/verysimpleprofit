import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { LogoutButton } from "../member/logout-button";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin" }, robots: { index: false } };

const NAV: { href: string; label: string; roles: ("ADMIN" | "EDITOR")[] }[] = [
  { href: "/admin", label: "Dashboard", roles: ["ADMIN"] },
  { href: "/admin/pesanan", label: "Pesanan", roles: ["ADMIN"] },
  { href: "/admin/produk", label: "Produk", roles: ["ADMIN"] },
  { href: "/admin/broker", label: "Broker", roles: ["ADMIN"] },
  { href: "/admin/konten/testimoni", label: "Testimoni", roles: ["ADMIN"] },
  { href: "/admin/konten/hasil", label: "Hasil Backtest/Live", roles: ["ADMIN"] },
  { href: "/admin/konten/faq", label: "FAQ", roles: ["ADMIN"] },
  { href: "/admin/pengaturan", label: "Pengaturan", roles: ["ADMIN"] },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole(["ADMIN", "EDITOR"], "/admin");
  const nav = NAV.filter((n) => n.roles.includes(user.role as "ADMIN" | "EDITOR"));

  return (
    <div className="min-h-dvh bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="flex h-14 items-center justify-between gap-4 px-4">
          <Link href="/admin" className="font-bold">
            Admin
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <Link href="/" className="text-muted hover:text-ink">Lihat situs ↗</Link>
            <span className="hidden text-muted sm:inline">{user.email}</span>
            <LogoutButton />
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto border-t border-slate-100 px-2 text-sm lg:hidden">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="whitespace-nowrap px-3 py-2 text-slate-600 hover:text-ink">
              {n.label}
            </Link>
          ))}
        </nav>
      </header>
      <div className="flex">
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-56 shrink-0 border-r border-slate-200 bg-white p-3 lg:block">
          <nav className="flex flex-col gap-0.5 text-sm">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="rounded-md px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-ink">
                {n.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
