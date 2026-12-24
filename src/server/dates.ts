import "server-only";

import { and, asc, eq, gte, lte } from "drizzle-orm";
import { db } from "@/db";
import { dates } from "@/db/schema";
import { addDaysISO, todayISO } from "@/lib/format";

export async function getDates(userId: string, clientId?: string) {
  return db
    .select()
    .from(dates)
    .where(
      clientId
        ? and(eq(dates.userId, userId), eq(dates.clientId, clientId))
        : eq(dates.userId, userId),
    )
    .orderBy(asc(dates.occursOn));
}

export async function getUpcomingDates(userId: string, days = 30) {
  return db
    .select()
    .from(dates)
    .where(
      and(
        eq(dates.userId, userId),
        gte(dates.occursOn, todayISO()),
        lte(dates.occursOn, addDaysISO(days)),
      ),
    )
    .orderBy(asc(dates.occursOn));
}

export async function createDate(
  userId: string,
  input: {
    title: string;
    kind?: string;
    occursOn: string;
    clientId?: string | null;
    projectId?: string | null;
    recurrence?: string;
    notes?: string | null;
  },
) {
  await db.insert(dates).values({
    userId,
    title: input.title,
    kind: input.kind || "entrega",
    occursOn: input.occursOn,
    clientId: input.clientId,
    projectId: input.projectId,
    recurrence: input.recurrence || "none",
    notes: input.notes,
  });
}
