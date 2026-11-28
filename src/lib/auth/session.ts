import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Role, User } from "@prisma/client";
import { db } from "../db";
import { env } from "../env";
import { adminAuth } from "../firebase/admin";

export const SESSION_COOKIE = "__session";
export const SESSION_DAYS = 14;

/** Tukar ID token Firebase → session cookie + upsert user di PostgreSQL. */
export async function createSession(idToken: string): Promise<User> {
  const auth = adminAuth();
  const decoded = await auth.verifyIdToken(idToken, true);

  // Token harus baru (login < 5 menit) agar session cookie tidak dibuat dari token curian lama.
  if (Date.now() / 1000 - decoded.auth_time > 5 * 60) {
    throw new Error("Login sudah kedaluwarsa, silakan masuk lagi");
  }
  if (!decoded.email || !decoded.email_verified) {
    throw new Error("Email Google belum terverifikasi");
  }

  const email = decoded.email.toLowerCase();
  const isAdminEmail = email === env().ADMIN_EMAIL.toLowerCase();

  const user = await db.user.upsert({
    where: { firebaseUid: decoded.uid },
    create: {
      firebaseUid: decoded.uid,
      email,
      name: decoded.name ?? email.split("@")[0],
      photoUrl: decoded.picture ?? null,
      role: isAdminEmail ? "ADMIN" : "MEMBER",
    },
    update: {
      email,
      photoUrl: decoded.picture ?? undefined,
      ...(isAdminEmail ? { role: "ADMIN" as const } : {}),
    },
  });

  const expiresIn = SESSION_DAYS * 24 * 60 * 60 * 1000;
  const cookie = await auth.createSessionCookie(idToken, { expiresIn });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, cookie, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: expiresIn / 1000,
  });
  return user;
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const value = jar.get(SESSION_COOKIE)?.value;
  jar.delete(SESSION_COOKIE);
  if (value) {
    try {
      const decoded = await adminAuth().verifySessionCookie(value);
      await adminAuth().revokeRefreshTokens(decoded.sub);
    } catch {
      // cookie sudah tidak valid, abaikan
    }
  }
}

/** User yang sedang login, atau null. Di-cache per request. */
export const currentUser = cache(async (): Promise<User | null> => {
  const jar = await cookies();
  const value = jar.get(SESSION_COOKIE)?.value;
  if (!value) return null;
  try {
    const decoded = await adminAuth().verifySessionCookie(value, true);
    return await db.user.findUnique({ where: { firebaseUid: decoded.uid } });
  } catch {
    return null;
  }
});

/** Wajib login (dan WhatsApp terisi). Jika belum, arahkan ke halaman masuk lalu kembali ke `next`. */
export async function requireUser(next = "/member"): Promise<User> {
  const user = await currentUser();
  if (!user) redirect(`/masuk?next=${encodeURIComponent(next)}`);
  if (!user.whatsapp) redirect(`/lengkapi-profil?next=${encodeURIComponent(next)}`);
  return user;
}

export async function requireRole(roles: Role[], next = "/admin"): Promise<User> {
  const user = await requireUser(next);
  if (!roles.includes(user.role)) redirect("/");
  return user;
}

export const requireAdmin = (next = "/admin") => requireRole(["ADMIN"], next);
export const requireEditor = (next = "/admin/artikel") => requireRole(["ADMIN", "EDITOR"], next);

/** Hanya izinkan redirect ke path internal agar tidak jadi open redirect. */
export function safeNext(next: string | null | undefined, fallback = "/member"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
