import "server-only";

import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { meetings } from "@/db/schema";
import { requireClient } from "@/server/clients";

export async function getMeetings(userId: string, clientId: string) {
  return db
    .select()
    .from(meetings)
    .where(and(eq(meetings.userId, userId), eq(meetings.clientId, clientId)))
    .orderBy(desc(meetings.heldAt));
}

export async function createMeeting(
  userId: string,
  input: {
    clientId: string;
    title: string;
    heldAt?: string | null;
    transcript?: string | null;
    summary?: string | null;
    agreements?: string | null;
    recordingUrl?: string | null;
  },
) {
  await requireClient(userId, input.clientId);
  await db.insert(meetings).values({
    userId,
    clientId: input.clientId,
    title: input.title,
    heldAt: new Date(input.heldAt || Date.now()),
    transcript: input.transcript,
    summary: input.summary,
    agreements: input.agreements,
    recordingUrl: input.recordingUrl,
  });
}
