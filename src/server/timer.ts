import "server-only";

import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { rows, timeEntries } from "@/db/schema";
import { requireRow } from "@/server/rows";

function elapsedMinutes(startedAt: Date) {
  return Math.max(1, Math.round((Date.now() - startedAt.getTime()) / 60000));
}

export async function getTimeEntries(userId: string, rowId?: string) {
  return db
    .select()
    .from(timeEntries)
    .where(
      rowId
        ? and(eq(timeEntries.userId, userId), eq(timeEntries.rowId, rowId))
        : eq(timeEntries.userId, userId),
    )
    .orderBy(desc(timeEntries.startedAt));
}

export async function getRunningTimer(userId: string) {
  const [entry] = await db
    .select()
    .from(timeEntries)
    .where(and(eq(timeEntries.userId, userId), isNull(timeEntries.endedAt)))
    .limit(1);
  return entry ?? null;
}

export async function getTodayMinutes(userId: string) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const [result] = await db
    .select({
      minutes: sql<number>`coalesce(sum(${timeEntries.minutes}), 0)`,
    })
    .from(timeEntries)
    .where(eq(timeEntries.userId, userId));
  return Number(result?.minutes ?? 0);
}

export async function startTimer(userId: string, rowId: string) {
  await requireRow(userId, rowId);

  await db.transaction(async (tx) => {
    const running = await tx
      .select()
      .from(timeEntries)
      .where(and(eq(timeEntries.userId, userId), isNull(timeEntries.endedAt)));

    for (const entry of running) {
      await tx
        .update(timeEntries)
        .set({ endedAt: new Date(), minutes: elapsedMinutes(entry.startedAt) })
        .where(and(eq(timeEntries.id, entry.id), eq(timeEntries.userId, userId)));
    }

    await tx.insert(timeEntries).values({
      userId,
      rowId,
      startedAt: new Date(),
      source: "timer",
    });
  });
}

export async function stopTimer(userId: string) {
  const entry = await getRunningTimer(userId);
  if (!entry) throw new Error("No hay un timer activo.");

  await db
    .update(timeEntries)
    .set({ endedAt: new Date(), minutes: elapsedMinutes(entry.startedAt) })
    .where(and(eq(timeEntries.id, entry.id), eq(timeEntries.userId, userId)));
}

export async function addManualTime(
  userId: string,
  input: {
    rowId: string;
    hours: number;
    minutes: number;
    note?: string | null;
  },
) {
  await requireRow(userId, input.rowId);
  const total = Math.round(input.hours * 60 + input.minutes);
  if (total <= 0) {
    throw new Error("Indica horas o minutos mayores a cero.");
  }

  const startedAt = new Date();
  await db.insert(timeEntries).values({
    userId,
    rowId: input.rowId,
    startedAt,
    endedAt: startedAt,
    minutes: total,
    source: "manual",
    note: input.note,
  });
}

export async function getTimerRowTitle(userId: string, rowId: string) {
  const [row] = await db
    .select()
    .from(rows)
    .where(and(eq(rows.userId, userId), eq(rows.id, rowId)))
    .limit(1);
  return row ?? null;
}
