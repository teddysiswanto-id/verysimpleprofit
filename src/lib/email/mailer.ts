import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import type { Prisma } from "@prisma/client";
import { db } from "../db";
import { env } from "../env";
import { DEFAULT_TEMPLATES, render, type TemplateKey } from "./templates";

let transporter: Transporter | undefined;

function transport(): Transporter {
  const e = env();
  transporter ??= nodemailer.createTransport({
    host: e.SMTP_HOST,
    port: e.SMTP_PORT,
    secure: e.SMTP_PORT === 465,
    auth: { user: e.SMTP_USER, pass: e.SMTP_PASS },
  });
  return transporter;
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function toHtml(text: string): string {
  const linked = escapeHtml(text).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>');
  return `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1f2937">${linked.replace(/\n/g, "<br>")}</div>`;
}

async function loadTemplate(key: TemplateKey) {
  const custom = await db.emailTemplate.findUnique({ where: { key } });
  return custom ?? DEFAULT_TEMPLATES[key];
}

async function deliver(to: string, key: TemplateKey, vars: Record<string, string | number | undefined>) {
  const tpl = await loadTemplate(key);
  const subject = render(tpl.subject, vars);
  const text = render(tpl.body, vars);
  await transport().sendMail({ from: env().MAIL_FROM, to, subject, text, html: toHtml(text) });
}

/**
 * Kirim email sekarang; jika gagal, simpan di outbox untuk dicoba ulang oleh cron.
 * Tidak pernah melempar error ke pemanggil agar aksi utama (mis. approve) tetap berhasil.
 */
export async function sendEmail(
  to: string,
  key: TemplateKey,
  vars: Record<string, string | number | undefined>,
): Promise<void> {
  const row = await db.emailOutbox.create({
    data: { to, templateKey: key, payload: vars as Prisma.InputJsonValue },
  });
  try {
    await deliver(to, key, vars);
    await db.emailOutbox.update({ where: { id: row.id }, data: { status: "SENT", sentAt: new Date(), attempts: 1 } });
  } catch (err) {
    await db.emailOutbox.update({
      where: { id: row.id },
      data: { attempts: 1, lastError: String(err).slice(0, 500) },
    });
  }
}

/** Dipanggil cron: kirim ulang email yang tertunda (maks. 5 percobaan). */
export async function flushOutbox(limit = 20): Promise<{ sent: number; failed: number }> {
  const rows = await db.emailOutbox.findMany({
    where: { status: "PENDING", attempts: { lt: 5 } },
    orderBy: { createdAt: "asc" },
    take: limit,
  });
  let sent = 0;
  let failed = 0;
  for (const r of rows) {
    try {
      await deliver(r.to, r.templateKey as TemplateKey, r.payload as Record<string, string>);
      await db.emailOutbox.update({ where: { id: r.id }, data: { status: "SENT", sentAt: new Date(), attempts: r.attempts + 1 } });
      sent++;
    } catch (err) {
      const attempts = r.attempts + 1;
      await db.emailOutbox.update({
        where: { id: r.id },
        data: { attempts, lastError: String(err).slice(0, 500), status: attempts >= 5 ? "FAILED" : "PENDING" },
      });
      failed++;
    }
  }
  return { sent, failed };
}
