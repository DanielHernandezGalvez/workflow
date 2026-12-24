import "server-only";

import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { resources } from "@/db/schema";
import { requireClient } from "@/server/clients";

export async function getResources(userId: string, clientId: string) {
  return db
    .select()
    .from(resources)
    .where(and(eq(resources.userId, userId), eq(resources.clientId, clientId)))
    .orderBy(desc(resources.createdAt));
}

export async function createResource(
  userId: string,
  input: {
    clientId: string;
    projectId?: string | null;
    kind?: string;
    title: string;
    url?: string | null;
    notes?: string | null;
  },
) {
  await requireClient(userId, input.clientId);
  await db.insert(resources).values({
    userId,
    clientId: input.clientId,
    projectId: input.projectId,
    kind: input.kind || "otro",
    title: input.title,
    url: input.url,
    notes: input.notes,
  });
}
