"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import {
  clients,
  credentials,
  dates,
  inboxItems,
  meetings,
  projectTechnologies,
  projects,
  resources,
  tasks,
  timeEntries,
} from "@/db/schema";
import { actionFail, actionOk, type ActionResult } from "@/lib/action-result";
import { CHECKLISTS } from "@/lib/constants";
import { requireSession } from "@/lib/session";
import {
  decryptText,
  encryptText,
} from "@/lib/vault-crypto";
import {
  getUnlockedVaultKey,
  lockVault,
  setupVault,
  unlockVault,
  getVaultProfile,
} from "@/lib/vault";

function text(form: FormData, key: string) {
  return String(form.get(key) ?? "").trim();
}

function optional(form: FormData, key: string) {
  const value = text(form, key);
  return value.length ? value : null;
}

function refresh() {
  revalidatePath("/", "layout");
}

export async function createClientAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const name = text(form, "name");
  if (!name) return actionFail("El cliente necesita nombre.");

  const [client] = await db
    .insert(clients)
    .values({
      userId: session.user.id,
      name,
      status: text(form, "status") || "activo",
      contactName: optional(form, "contactName"),
      phone: optional(form, "phone"),
      email: optional(form, "email"),
      whatsappUrl: optional(form, "whatsappUrl"),
      notes: optional(form, "notes"),
    })
    .returning();

  const projectName = text(form, "projectName") || `Sitio de ${name}`;
  const type = text(form, "projectType") || "sitio";
  await db.insert(projects).values({
    userId: session.user.id,
    clientId: client.id,
    name: projectName,
    type,
    status: "brief",
    liveUrl: optional(form, "liveUrl"),
    hosting: optional(form, "hosting"),
    domain: optional(form, "domain"),
    checklist: JSON.stringify(
      (CHECKLISTS[type] ?? CHECKLISTS.sitio).map((item) => ({
        item,
        done: false,
      })),
    ),
    startedAt: optional(form, "startedAt"),
  });

  refresh();
  return actionOk("Expediente creado.", `/clientes/${client.id}`);
}

export async function updateClientAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const id = text(form, "id");
  await db
    .update(clients)
    .set({
      name: text(form, "name"),
      status: text(form, "status") || "activo",
      contactName: optional(form, "contactName"),
      phone: optional(form, "phone"),
      email: optional(form, "email"),
      whatsappUrl: optional(form, "whatsappUrl"),
      collaboratorNotes: optional(form, "collaboratorNotes"),
      notes: optional(form, "notes"),
      updatedAt: new Date(),
    })
    .where(and(eq(clients.id, id), eq(clients.userId, session.user.id)));
  refresh();
  return actionOk("Ficha actualizada.");
}

export async function createProjectAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const clientId = text(form, "clientId");
  const type = text(form, "type") || "sitio";
  await db.insert(projects).values({
    userId: session.user.id,
    clientId,
    name: text(form, "name"),
    type,
    status: text(form, "status") || "brief",
    liveUrl: optional(form, "liveUrl"),
    stagingUrl: optional(form, "stagingUrl"),
    hosting: optional(form, "hosting"),
    domain: optional(form, "domain"),
    startedAt: optional(form, "startedAt"),
    checklist: JSON.stringify(
      (CHECKLISTS[type] ?? CHECKLISTS.sitio).map((item) => ({
        item,
        done: false,
      })),
    ),
  });
  refresh();
  return actionOk("Proyecto agregado.");
}

export async function updateProjectAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const id = text(form, "id");
  await db
    .update(projects)
    .set({
      name: text(form, "name"),
      type: text(form, "type") || "sitio",
      status: text(form, "status") || "brief",
      liveUrl: optional(form, "liveUrl"),
      stagingUrl: optional(form, "stagingUrl"),
      hosting: optional(form, hostOrHosting(form)),
      domain: optional(form, "domain"),
      startedAt: optional(form, "startedAt"),
      deliveredAt: optional(form, "deliveredAt"),
      updatedAt: new Date(),
    })
    .where(and(eq(projects.id, id), eq(projects.userId, session.user.id)));

  const selected = form.getAll("technologyIds").map(String);
  await db
    .delete(projectTechnologies)
    .where(eq(projectTechnologies.projectId, id));
  if (selected.length) {
    await db.insert(projectTechnologies).values(
      selected.map((technologyId) => ({
        projectId: id,
        technologyId,
      })),
    );
  }
  refresh();
  return actionOk("Proyecto actualizado.");
}

function hostOrHosting(form: FormData) {
  return form.has("hosting") ? "hosting" : "hosting";
}

export async function toggleChecklistAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const id = text(form, "id");
  const index = Number(text(form, "index"));
  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, id), eq(projects.userId, session.user.id)))
    .limit(1);
  if (!project?.checklist) return actionFail("No hay checklist para actualizar.");
  const items = JSON.parse(project.checklist) as { item: string; done: boolean }[];
  if (!items[index]) return actionFail("Ese paso no existe.");
  items[index].done = !items[index].done;
  await db
    .update(projects)
    .set({ checklist: JSON.stringify(items), updatedAt: new Date() })
    .where(eq(projects.id, id));
  refresh();
  return actionOk("Checklist actualizado.");
}

export async function createTaskAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const title = text(form, "title");
  if (!title) return actionFail("La tarea necesita un título.");
  await db.insert(tasks).values({
    userId: session.user.id,
    title,
    clientId: optional(form, "clientId"),
    projectId: optional(form, "projectId"),
    notes: optional(form, "notes"),
    urgent: text(form, "urgent") === "on" || text(form, "urgent") === "true",
    important:
      text(form, "important") === ""
        ? true
        : text(form, "important") === "on" || text(form, "important") === "true",
    waitingOnClient:
      text(form, "waitingOnClient") === "on" ||
      text(form, "waitingOnClient") === "true",
    dueAt: optional(form, "dueAt"),
  });
  refresh();
  return actionOk("Tarea creada.");
}

export async function updateTaskQuadrantAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  await db
    .update(tasks)
    .set({
      urgent: text(form, "urgent") === "true",
      important: text(form, "important") === "true",
      updatedAt: new Date(),
    })
    .where(
      and(eq(tasks.id, text(form, "id")), eq(tasks.userId, session.user.id)),
    );
  refresh();
  return actionOk("Tarea movida de cuadrante.");
}

export async function toggleTaskAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const id = text(form, "id");
  const [task] = await db
    .select()
    .from(tasks)
    .where(and(eq(tasks.id, id), eq(tasks.userId, session.user.id)))
    .limit(1);
  if (!task) return actionFail("Tarea no encontrada.");
  await db
    .update(tasks)
    .set({
      status: task.status === "hecha" ? "abierta" : "hecha",
      updatedAt: new Date(),
    })
    .where(eq(tasks.id, id));
  refresh();
  return actionOk(task.status === "hecha" ? "Tarea reabierta." : "Tarea completada.");
}

export async function createDateAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  await db.insert(dates).values({
    userId: session.user.id,
    title: text(form, "title"),
    kind: text(form, "kind") || "entrega",
    occursOn: text(form, "occursOn"),
    clientId: optional(form, "clientId"),
    projectId: optional(form, "projectId"),
    recurrence: text(form, "recurrence") || "none",
    notes: optional(form, "notes"),
  });
  refresh();
  return actionOk("Fecha guardada.");
}

export async function createInboxAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const body = text(form, "body");
  if (!body) return actionFail("Escribe algo para guardar en la bandeja.");
  await db.insert(inboxItems).values({
    userId: session.user.id,
    body,
  });
  refresh();
  return actionOk("Guardado en la bandeja.");
}

export async function resolveInboxAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const id = text(form, "id");
  const mode = text(form, "mode");
  const [item] = await db
    .select()
    .from(inboxItems)
    .where(and(eq(inboxItems.id, id), eq(inboxItems.userId, session.user.id)))
    .limit(1);
  if (!item) return actionFail("Ese pendiente ya no está en la bandeja.");

  if (mode === "tarea") {
    await db.insert(tasks).values({
      userId: session.user.id,
      title: item.body,
      clientId: optional(form, "clientId"),
      important: true,
    });
  }

  await db
    .update(inboxItems)
    .set({ status: "hecha" })
    .where(eq(inboxItems.id, id));
  refresh();
  return actionOk(mode === "tarea" ? "Pendiente convertido en tarea." : "Pendiente archivado.");
}

export async function createResourceAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  await db.insert(resources).values({
    userId: session.user.id,
    clientId: text(form, "clientId"),
    projectId: optional(form, "projectId"),
    kind: text(form, "kind") || "otro",
    title: text(form, "title"),
    url: optional(form, "url"),
    notes: optional(form, "notes"),
  });
  refresh();
  return actionOk("Recurso guardado.");
}

export async function createMeetingAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  await db.insert(meetings).values({
    userId: session.user.id,
    clientId: text(form, "clientId"),
    title: text(form, "title"),
    heldAt: new Date(text(form, "heldAt") || Date.now()),
    transcript: optional(form, "transcript"),
    summary: optional(form, "summary"),
    agreements: optional(form, "agreements"),
    recordingUrl: optional(form, "recordingUrl"),
  });
  refresh();
  return actionOk("Junta guardada.");
}

export async function meetingToTasksAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const agreements = text(form, "agreements");
  const clientId = optional(form, "clientId");
  const lines = agreements
    .split("\n")
    .map((line) => line.replace(/^[-*]\s*/, "").trim())
    .filter(Boolean);
  if (!lines.length) return actionFail("No hay acuerdos para convertir.");
  await db.insert(tasks).values(
    lines.map((title) => ({
      userId: session.user.id,
      clientId,
      title,
      important: true,
      urgent: true,
    })),
  );
  refresh();
  return actionOk("Acuerdos convertidos en tareas.");
}

export async function setupVaultAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const passphrase = text(form, "passphrase");
  if (passphrase.length < 6) {
    return actionFail("Usa una frase de al menos 6 caracteres.");
  }
  const existing = await getVaultProfile(session.user.id);
  if (existing) {
    await unlockVault(session.user.id, passphrase);
  } else {
    await setupVault(session.user.id, passphrase);
  }
  refresh();
  return actionOk("Bóveda lista.");
}

export async function unlockVaultAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  try {
    await unlockVault(session.user.id, text(form, "passphrase"));
  } catch (error) {
    return actionFail(error instanceof Error ? error.message : "No se pudo abrir la bóveda.");
  }
  refresh();
  return actionOk("Bóveda desbloqueada.");
}

export async function lockVaultAction(_form?: FormData): Promise<ActionResult> {
  await requireSession();
  await lockVault();
  refresh();
  return actionOk("Bóveda bloqueada.");
}

export async function createCredentialAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const key = await getUnlockedVaultKey();
  if (!key) return actionFail("Desbloquea la bóveda para guardar accesos.");

  await db.insert(credentials).values({
    userId: session.user.id,
    clientId: text(form, "clientId"),
    projectId: optional(form, "projectId"),
    kind: text(form, "kind") || "otro",
    label: text(form, "label"),
    url: optional(form, "url"),
    usernameEnc: optional(form, "username")
      ? encryptText(text(form, "username"), key)
      : null,
    passwordEnc: optional(form, "password")
      ? encryptText(text(form, "password"), key)
      : null,
    notesEnc: optional(form, "notes")
      ? encryptText(text(form, "notes"), key)
      : null,
  });
  refresh();
  return actionOk("Acceso guardado y cifrado.");
}

export async function revealCredentialAction(credentialId: string) {
  const session = await requireSession();
  const key = await getUnlockedVaultKey();
  if (!key) throw new Error("Bóveda bloqueada.");
  const [row] = await db
    .select()
    .from(credentials)
    .where(
      and(
        eq(credentials.id, credentialId),
        eq(credentials.userId, session.user.id),
      ),
    )
    .limit(1);
  if (!row) throw new Error("Acceso no encontrado.");
  return {
    username: row.usernameEnc ? decryptText(row.usernameEnc, key) : "",
    password: row.passwordEnc ? decryptText(row.passwordEnc, key) : "",
    notes: row.notesEnc ? decryptText(row.notesEnc, key) : "",
  };
}

export async function startTimerAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const projectId = text(form, "projectId");
  const running = await db
    .select()
    .from(timeEntries)
    .where(
      and(eq(timeEntries.userId, session.user.id), isNull(timeEntries.endedAt)),
    );
  for (const entry of running) {
    const minutes = Math.max(
      1,
      Math.round((Date.now() - entry.startedAt.getTime()) / 60000),
    );
    await db
      .update(timeEntries)
      .set({ endedAt: new Date(), minutes })
      .where(eq(timeEntries.id, entry.id));
  }
  await db.insert(timeEntries).values({
    userId: session.user.id,
    projectId,
    startedAt: new Date(),
    source: "timer",
  });
  refresh();
  return actionOk("Timer iniciado.");
}

export async function stopTimerAction(_form?: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const [entry] = await db
    .select()
    .from(timeEntries)
    .where(
      and(eq(timeEntries.userId, session.user.id), isNull(timeEntries.endedAt)),
    )
    .limit(1);
  if (!entry) return actionFail("No hay un timer activo.");
  const minutes = Math.max(
    1,
    Math.round((Date.now() - entry.startedAt.getTime()) / 60000),
  );
  await db
    .update(timeEntries)
    .set({ endedAt: new Date(), minutes })
    .where(eq(timeEntries.id, entry.id));
  refresh();
  return actionOk("Timer detenido.");
}

export async function addManualTimeAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const hours = Number(text(form, "hours") || "0");
  const minutes = Number(text(form, "minutes") || "0");
  const total = Math.round(hours * 60 + minutes);
  if (total <= 0) return actionFail("Indica horas o minutos mayores a cero.");
  const startedAt = new Date();
  await db.insert(timeEntries).values({
    userId: session.user.id,
    projectId: text(form, "projectId"),
    startedAt,
    endedAt: startedAt,
    minutes: total,
    source: "manual",
    note: optional(form, "note"),
  });
  refresh();
  return actionOk("Horas registradas.");
}

export async function signOutAction(_form?: FormData) {
  const { auth } = await import("@/lib/auth");
  const { headers } = await import("next/headers");
  await auth.api.signOut({ headers: await headers() });
  redirect("/auth/sign-in");
}
