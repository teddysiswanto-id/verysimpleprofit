import { NextResponse, type NextRequest } from "next/server";
import { currentUser } from "@/lib/auth/session";
import { licenseDownloadUrl } from "@/lib/services/licenses";

export const dynamic = "force-dynamic";

/**
 * Unduh file EA. Cek login & hak akses, lalu arahkan ke link R2 yang berlaku 10 menit.
 * File tidak pernah bisa diakses lewat URL langsung karena bucket bersifat privat.
 */
export async function GET(req: NextRequest, ctx: RouteContext<"/api/download/[orderId]">) {
  const { orderId } = await ctx.params;
  const user = await currentUser();
  if (!user) {
    const url = req.nextUrl.clone();
    url.pathname = "/masuk";
    url.search = `?next=${encodeURIComponent("/member/lisensi")}`;
    return NextResponse.redirect(url);
  }

  const fileId = req.nextUrl.searchParams.get("file") ?? undefined;
  try {
    const signed = await licenseDownloadUrl(orderId, user, fileId);
    if (!signed) {
      return new NextResponse("File tidak tersedia atau lisensi tidak aktif.", {
        status: 404,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }
    const res = NextResponse.redirect(signed, 302);
    res.headers.set("Cache-Control", "no-store");
    res.headers.set("Referrer-Policy", "no-referrer");
    return res;
  } catch (err) {
    console.error("[download]", err);
    return new NextResponse("Gagal menyiapkan unduhan. Coba lagi.", { status: 500 });
  }
}
