import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { db, pool } from "@/db";
import { clients, inboxItems, tasks, user } from "@/db/schema";
import { createClientWithProject, getClient } from "@/server/clients";
import { createInboxItem, getInbox, resolveInboxItem } from "@/server/inbox";
import {
  createProject,
  getProject,
  getProjects,
  toggleChecklistItem,
  updateProject,
} from "@/server/projects";
import {
  addManualTime,
  getRunningTimer,
  getTimeEntries,
  startTimer,
  stopTimer,
} from "@/server/timer";
import { parseChecklist } from "@/server/checklist";

const marker = `TEST-DAL-${Date.now()}`;

describe("DAL por agregado", () => {
  let userId = "";
  let clientId = "";
  let projectId = "";
  const createdInboxIds: string[] = [];
  const createdTaskTitles: string[] = [];

  beforeAll(async () => {
    const [row] = await db.select({ id: user.id }).from(user).limit(1);
    if (!row) {
      throw new Error("No hay usuario en la base para las pruebas de integración.");
    }
    userId = row.id;
  });

  afterAll(async () => {
    if (clientId) {
      await db.delete(clients).where(eq(clients.id, clientId));
    }
    for (const id of createdInboxIds) {
      await db.delete(inboxItems).where(eq(inboxItems.id, id));
    }
    for (const title of createdTaskTitles) {
      await db.delete(tasks).where(eq(tasks.title, title));
    }
    await pool.end();
  });

  it("crea cliente y proyecto rediseño en una transacción", async () => {
    const client = await createClientWithProject(userId, {
      name: marker,
      projectName: `${marker} proyecto`,
      projectType: "rediseño",
    });
    clientId = client.id;

    const stored = await getClient(userId, client.id);
    expect(stored?.name).toBe(marker);

    const projectRows = await getProjects(userId, client.id);
    expect(projectRows).toHaveLength(1);
    expect(projectRows[0]?.type).toBe("rediseño");
    projectId = projectRows[0]!.id;

    const checklist = parseChecklist(projectRows[0]!.checklist);
    expect(checklist[0]?.item).toBe("Auditoría del sitio actual");
  });

  it("impide leer un proyecto con otro userId", async () => {
    const foreign = await getProject("usuario-ajeno", projectId);
    expect(foreign).toBeNull();
    await expect(
      updateProject("usuario-ajeno", projectId, {
        name: "hack",
        technologyIds: [],
      }),
    ).rejects.toThrow("Proyecto no encontrado.");
  });

  it("marca un paso del checklist", async () => {
    await toggleChecklistItem(userId, projectId, 0);
    const project = await getProject(userId, projectId);
    const checklist = parseChecklist(project?.checklist ?? null);
    expect(checklist[0]?.done).toBe(true);
  });

  it("agrega un segundo proyecto al mismo cliente", async () => {
    const extra = await createProject(userId, {
      clientId,
      name: `${marker} extra`,
      type: "landing",
    });
    expect(extra.type).toBe("landing");
  });

  it("registra timer y horas manuales", async () => {
    const running = await getRunningTimer(userId);
    if (running) {
      throw new Error(
        "Hay un timer activo; deténlo antes de correr las pruebas de integración.",
      );
    }

    await startTimer(userId, projectId);
    expect((await getRunningTimer(userId))?.projectId).toBe(projectId);
    await stopTimer(userId);
    expect(await getRunningTimer(userId)).toBeNull();

    await addManualTime(userId, {
      projectId,
      hours: 1,
      minutes: 15,
      note: marker,
    });
    const entries = await getTimeEntries(userId, projectId);
    expect(entries.some((entry) => entry.minutes === 75)).toBe(true);
  });

  it("convierte un pendiente de bandeja en tarea", async () => {
    const body = `${marker} pendiente`;
    createdTaskTitles.push(body);
    await createInboxItem(userId, body);
    const open = await getInbox(userId);
    const item = open.find((row) => row.body === body);
    expect(item).toBeTruthy();
    createdInboxIds.push(item!.id);

    const converted = await resolveInboxItem(userId, item!.id, {
      mode: "tarea",
      clientId,
    });
    expect(converted).toBe(true);

    const remaining = await getInbox(userId);
    expect(remaining.some((row) => row.id === item!.id)).toBe(false);
  });
});
