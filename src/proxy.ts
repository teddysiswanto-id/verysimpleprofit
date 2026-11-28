import { NextResponse, type NextRequest } from "next/server";

/**
 * Pemeriksaan cepat: halaman member/admin tanpa cookie sesi langsung diarahkan ke /masuk.
 * Verifikasi sesungguhnya (tanda tangan cookie & role) tetap dilakukan di server lewat requireUser/requireRole.
 */
export function proxy(req: NextRequest) {
  const hasSession = req.cookies.has("__session");
  if (!hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = "/masuk";
    url.search = `?next=${encodeURIComponent(req.nextUrl.pathname + req.nextUrl.search)}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/member/:path*", "/admin/:path*", "/order/:path*", "/lengkapi-profil"],
};
