import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { todayWib } from "@/lib/domain/dates";
import { formatRupiah } from "@/lib/domain/pricing";

export const metadata: Metadata = { title: "Dashboard" };

/** Awal bulan ini (00:00 WIB) sebagai instant UTC. */
function startOfMonthWib(): Date {
  const [y, m] = todayWib().split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1) - 7 * 3_600_000);
}

export default async function AdminDashboard() {
  await requireAdmin();
  const since24h = new Date(Date.now() - 24 * 3_600_000);
  const [newOrders, ibCheck, verifying, awaitingFile, swaps, expiring, revenue, lastCron, newFollows] = await Promise.all([
    db.order.count({ where: { createdAt: { gte: since24h } } }),
    db.order.count({ where: { status: "VERIFYING_IB" } }),
    db.order.count({ where: { status: "VERIFYING" } }),
    db.order.count({ where: { status: "AWAITING_FILE" } }),
    db.swapRequest.count({ where: { status: { in: ["PENDING", "APPROVED"] } } }),
    db.order.count({ where: { status: "EXPIRING" } }),
    db.payment.aggregate({ where: { status: "APPROVED", verifiedAt: { gte: startOfMonthWib() } }, _sum: { amount: true } }),
    db.cronRun.findFirst({ orderBy: { startedAt: "desc" } }),
    db.ibAccount.count({ where: { verifiedAt: null, source: "FOLLOW_FORM" } }),
  ]);

  const tiles = [
    { label: "Verifikasi IB", value: ibCheck, href: "/admin/pesanan?status=VERIFYING_IB", urgent: ibCheck > 0 },
    { label: "Menunggu verifikasi bayar", value: verifying, href: "/admin/pesanan?status=VERIFYING", urgent: verifying > 0 },
    { label: "Menunggu file", value: awaitingFile, href: "/admin/pesanan?status=AWAITING_FILE", urgent: awaitingFile > 0 },
    { label: "Pengajuan ganti akun", value: swaps, href: "/admin/pesanan", urgent: swaps > 0 },
    { label: "Lisensi akan berakhir", value: expiring, href: "/admin/pesanan?status=EXPIRING" },
    { label: "Order baru (24 jam)", value: newOrders, href: "/admin/pesanan" },
    { label: "Konfirmasi follow belum diverifikasi", value: newFollows, href: "/admin/broker" },
  ];

  return (
    <>
      <PageHeader title="Dashboard" />
      <div className="card mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">Pendapatan bulan ini (pembayaran disetujui)</p>
          <p className="mt-1 text-3xl font-bold tabular-nums">{formatRupiah(revenue._sum.amount ?? 0)}</p>
        </div>
        <p className="text-xs text-muted">
          Cron terakhir:{" "}
          {lastCron ? `${lastCron.job}, ${lastCron.startedAt.toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} WIB` : "belum pernah berjalan"}
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t) => (
          <Link
            key={t.label}
            href={t.href}
            className={`card hover:border-slate-300 ${t.urgent ? "border-amber-300 bg-amber-50" : ""}`}
          >
            <p className="text-sm text-muted">{t.label}</p>
            <p className="mt-2 text-3xl font-bold tabular-nums">{t.value}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
