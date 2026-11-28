import { NextResponse, type NextRequest } from "next/server";
import { createSession, destroySession } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  return !origin || origin === req.nextUrl.origin;
}

/** Login: tukar ID token Firebase dengan session cookie. */
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const body = (await req.json().catch(() => null)) as { idToken?: string } | null;
  if (!body?.idToken) return NextResponse.json({ error: "idToken wajib" }, { status: 400 });
  try {
    const user = await createSession(body.idToken);
    return NextResponse.json({ ok: true, needsProfile: !user.whatsapp });
  } catch (err) {
    console.error("[auth] gagal membuat sesi", err);
    return NextResponse.json({ error: "Login gagal, silakan coba lagi" }, { status: 401 });
  }
}

/** Logout. */
export async function DELETE(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  await destroySession();
  return NextResponse.json({ ok: true });
}
