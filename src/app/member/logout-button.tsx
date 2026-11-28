"use client";

export function LogoutButton() {
  async function onClick() {
    await fetch("/api/auth/session", { method: "DELETE" });
    window.location.assign("/");
  }
  return (
    <button type="button" onClick={onClick} className="btn-outline">
      Keluar
    </button>
  );
}
