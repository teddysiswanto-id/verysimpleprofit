import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";

export interface BankAccount {
  bank: string;
  number: string;
  holder: string;
}

export interface SiteSettings {
  siteName: string;
  banks: BankAccount[];
  payDeadlineHours: number;
  adminNotifyEmail: string;
  whatsappAdmin: string;
}

const DEFAULTS: SiteSettings = {
  siteName: "EA & Copytrade",
  banks: [],
  payDeadlineHours: 24,
  adminNotifyEmail: "",
  whatsappAdmin: "",
};

export async function getSettings(): Promise<SiteSettings> {
  const rows = await db.setting.findMany();
  const out: Record<string, unknown> = { ...DEFAULTS };
  for (const r of rows) out[r.key] = r.value;
  return out as unknown as SiteSettings;
}

export async function saveSettings(patch: Partial<SiteSettings>): Promise<void> {
  await db.$transaction(
    Object.entries(patch).map(([key, value]) =>
      db.setting.upsert({
        where: { key },
        create: { key, value: value as Prisma.InputJsonValue },
        update: { value: value as Prisma.InputJsonValue },
      }),
    ),
  );
}

export function formatBanks(banks: BankAccount[]): string {
  if (!banks.length) return "(rekening belum diatur admin)";
  return banks.map((b) => `${b.bank} ${b.number} a.n. ${b.holder}`).join("\n");
}
