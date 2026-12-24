import "server-only";

import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { tasks } from "@/db/schema";

export async function getTasks(userId: string, clientId?: string) {
  return db
    .select()
    .from(tasks)
    .where(
      clientId
        ? and(eq(tasks.userId, userId), eq(tasks.clientId, clientId))
        : eq(tasks.userId, userId),
    )
    .orderBy(desc(tasks.updatedAt));
}

export async function createTask(
  userId: string,
  input: {
    title: string;
    clientId?: string | null;
    projectId?: string | null;
    notes?: string | null;
    urgent?: boolean;
    important?: boolean;
    waitingOnClient?: boolean;
    dueAt?: string | null;
  },
) {
  await db.insert(tasks).values({
    userId,
    title: input.title,
    clientId: input.clientId,
    projectId: input.projectId,
    notes: input.notes,
    urgent: input.urgent ?? false,
    important: input.important ?? true,
    waitingOnClient: input.waitingOnClient ?? false,
    dueAt: input.dueAt,
  });
}

export async function createTasksFromAgreements(
  userId: string,
  agreements: string,
  clientId?: string | null,
) {
  const lines = agreements
    .split("\n")
    .map((line) => line.replace(/^[-*]\s*/, "").trim())
    .filter(Boolean);

  if (!lines.length) {
    throw new Error("No hay acuerdos para convertir.");
  }

  await db.insert(tasks).values(
    lines.map((title) => ({
      userId,
      clientId,
      title,
      important: true,
      urgent: true,
    })),
  );
}

export async function updateTaskQuadrant(
  userId: string,
  taskId: string,
  input: { urgent: boolean; important: boolean },
) {
  await db
    .update(tasks)
    .set({
      urgent: input.urgent,
      important: input.important,
      updatedAt: new Date(),
    })
    .where(and(eq(tasks.id, taskId), eq(tasks.userId, userId)));
}

export async function toggleTask(userId: string, taskId: string) {
  const [task] = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.id, taskId), eq(tasks.userId, userId)))
    .limit(1);
  if (!task) throw new Error("Tarea no encontrada.");

  const nextStatus = task.status === "hecha" ? "abierta" : "hecha";
  await db
    .update(tasks)
    .set({
      status: nextStatus,
      updatedAt: new Date(),
    })
    .where(and(eq(tasks.id, taskId), eq(tasks.userId, userId)));

  return nextStatus;
}
