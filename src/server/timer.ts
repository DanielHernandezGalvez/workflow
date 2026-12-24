import "server-only";

import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { timeEntries } from "@/db/schema";
import { requireProject } from "@/server/projects";

function elapsedMinutes(startedAt: Date) {
  return Math.max(1, Math.round((Date.now() - startedAt.getTime()) / 60000));
}

export async function getTimeEntries(userId: string, projectId?: string) {
  return db
    .select()
    .from(timeEntries)
    .where(
      projectId
        ? and(eq(timeEntries.userId, userId), eq(timeEntries.projectId, projectId))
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

export async function minutesByProject(userId: string) {
  return db
    .select({
      projectId: timeEntries.projectId,
      minutes: sql<number>`coalesce(sum(${timeEntries.minutes}), 0)`,
    })
    .from(timeEntries)
    .where(eq(timeEntries.userId, userId))
    .groupBy(timeEntries.projectId);
}

export async function startTimer(userId: string, projectId: string) {
  await requireProject(userId, projectId);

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
      projectId,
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
    projectId: string;
    hours: number;
    minutes: number;
    note?: string | null;
  },
) {
  await requireProject(userId, input.projectId);
  const total = Math.round(input.hours * 60 + input.minutes);
  if (total <= 0) {
    throw new Error("Indica horas o minutos mayores a cero.");
  }

  const startedAt = new Date();
  await db.insert(timeEntries).values({
    userId,
    projectId: input.projectId,
    startedAt,
    endedAt: startedAt,
    minutes: total,
    source: "manual",
    note: input.note,
  });
}
