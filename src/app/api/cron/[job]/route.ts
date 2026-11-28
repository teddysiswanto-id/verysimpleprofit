import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/lib/env";
import { safeEqual } from "@/lib/crypto";
import { runDaily, runFrequent } from "@/lib/jobs";

export const dynamic = "force-dynamic";

/**
 * Dipanggil Cron Jobs hPanel:
 *   curl -s -H "x-cron-secret: <CRON_SECRET>" https://domain/api/cron/frequent
 *   curl -s -H "x-cron-secret: <CRON_SECRET>" https://domain/api/cron/daily
 */
async function handle(req: NextRequest, ctx: { params: Promise<{ job: string }> }) {
  let expected: string;
  try {
    expected = env().CRON_SECRET;
  } catch (err) {
    console.error("[cron] konfigurasi belum lengkap", err);
    return NextResponse.json({ error: "server not configured" }, { status: 503 });
  }
  const secret = req.headers.get("x-cron-secret") ?? req.nextUrl.searchParams.get("key") ?? "";
  if (!safeEqual(secret, expected)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { job } = await ctx.params;
  try {
    if (job === "frequent") return NextResponse.json(await runFrequent());
    if (job === "daily") return NextResponse.json(await runDaily());
    return NextResponse.json({ error: "unknown job" }, { status: 404 });
  } catch (err) {
    console.error(`[cron:${job}]`, err);
    return NextResponse.json({ error: "job failed" }, { status: 500 });
  }
}

export { handle as GET, handle as POST };
