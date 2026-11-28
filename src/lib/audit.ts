import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";

export async function audit(
  userId: string | null,
  action: string,
  entity: string,
  entityId: string,
  data?: Record<string, unknown>,
): Promise<void> {
  await db.auditLog.create({
    data: { userId, action, entity, entityId, data: data as Prisma.InputJsonValue | undefined },
  });
}
