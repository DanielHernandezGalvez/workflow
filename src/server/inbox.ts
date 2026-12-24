import "server-only";

import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { inboxItems, tasks } from "@/db/schema";

export async function getInbox(userId: string) {
  return db
    .select()
    .from(inboxItems)
    .where(and(eq(inboxItems.userId, userId), eq(inboxItems.status, "abierta")))
    .orderBy(desc(inboxItems.createdAt));
}

export async function createInboxItem(userId: string, body: string) {
  await db.insert(inboxItems).values({
    userId,
    body,
  });
}

export async function resolveInboxItem(
  userId: string,
  inboxId: string,
  input: { mode: string; clientId?: string | null },
) {
  return db.transaction(async (tx) => {
    const [item] = await tx
      .select()
      .from(inboxItems)
      .where(and(eq(inboxItems.id, inboxId), eq(inboxItems.userId, userId)))
      .limit(1);
    if (!item) throw new Error("Ese pendiente ya no está en la bandeja.");

    if (input.mode === "tarea") {
      await tx.insert(tasks).values({
        userId,
        title: item.body,
        clientId: input.clientId,
        important: true,
      });
    }

    await tx
      .update(inboxItems)
      .set({ status: "hecha" })
      .where(and(eq(inboxItems.id, inboxId), eq(inboxItems.userId, userId)));

    return input.mode === "tarea";
  });
}
