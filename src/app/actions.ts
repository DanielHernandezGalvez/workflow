"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { actionFail, actionOk, type ActionResult } from "@/lib/action-result";
import { requireSession } from "@/lib/session";
import {
  getUnlockedVaultKey,
  getVaultProfile,
  lockVault,
  setupVault,
  unlockVault,
} from "@/lib/vault";
import { createClientWithProject, updateClient } from "@/server/clients";
import { createCredential, revealCredential } from "@/server/credentials";
import { createDate } from "@/server/dates";
import { createInboxItem, resolveInboxItem } from "@/server/inbox";
import { createMeeting } from "@/server/meetings";
import {
  createProject,
  toggleChecklistItem,
  updateProject,
} from "@/server/projects";
import { createResource } from "@/server/resources";
import {
  createTask,
  createTasksFromAgreements,
  toggleTask,
  updateTaskQuadrant,
} from "@/server/tasks";
import { addManualTime, startTimer, stopTimer } from "@/server/timer";

function text(form: FormData, key: string) {
  return String(form.get(key) ?? "").trim();
}

function optional(form: FormData, key: string) {
  const value = text(form, key);
  return value.length ? value : null;
}

function checked(form: FormData, key: string) {
  const value = text(form, key);
  return value === "on" || value === "true";
}

function refresh() {
  revalidatePath("/", "layout");
}

function failFrom(error: unknown, fallback: string): ActionResult {
  return actionFail(error instanceof Error ? error.message : fallback);
}

export async function createClientAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const name = text(form, "name");
  if (!name) return actionFail("El cliente necesita nombre.");

  try {
    const client = await createClientWithProject(session.user.id, {
      name,
      status: text(form, "status") || "activo",
      contactName: optional(form, "contactName"),
      phone: optional(form, "phone"),
      email: optional(form, "email"),
      whatsappUrl: optional(form, "whatsappUrl"),
      notes: optional(form, "notes"),
      projectName: text(form, "projectName") || undefined,
      projectType: text(form, "projectType") || "sitio",
      liveUrl: optional(form, "liveUrl"),
      hosting: optional(form, "hosting"),
      domain: optional(form, "domain"),
      startedAt: optional(form, "startedAt"),
    });
    refresh();
    return actionOk("Expediente creado.", `/clientes/${client.id}`);
  } catch (error) {
    return failFrom(error, "No se pudo crear el expediente.");
  }
}

export async function updateClientAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  try {
    await updateClient(session.user.id, text(form, "id"), {
      name: text(form, "name"),
      status: text(form, "status") || "activo",
      contactName: optional(form, "contactName"),
      phone: optional(form, "phone"),
      email: optional(form, "email"),
      whatsappUrl: optional(form, "whatsappUrl"),
      collaboratorNotes: optional(form, "collaboratorNotes"),
      notes: optional(form, "notes"),
    });
    refresh();
    return actionOk("Ficha actualizada.");
  } catch (error) {
    return failFrom(error, "No se pudo actualizar la ficha.");
  }
}

export async function createProjectAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  try {
    await createProject(session.user.id, {
      clientId: text(form, "clientId"),
      name: text(form, "name"),
      type: text(form, "type") || "sitio",
      status: text(form, "status") || "brief",
      liveUrl: optional(form, "liveUrl"),
      stagingUrl: optional(form, "stagingUrl"),
      hosting: optional(form, "hosting"),
      domain: optional(form, "domain"),
      startedAt: optional(form, "startedAt"),
    });
    refresh();
    return actionOk("Proyecto agregado.");
  } catch (error) {
    return failFrom(error, "No se pudo agregar el proyecto.");
  }
}

export async function updateProjectAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  try {
    await updateProject(session.user.id, text(form, "id"), {
      name: text(form, "name"),
      type: text(form, "type") || "sitio",
      status: text(form, "status") || "brief",
      liveUrl: optional(form, "liveUrl"),
      stagingUrl: optional(form, "stagingUrl"),
      hosting: optional(form, "hosting"),
      domain: optional(form, "domain"),
      startedAt: optional(form, "startedAt"),
      deliveredAt: optional(form, "deliveredAt"),
      technologyIds: form.getAll("technologyIds").map(String),
    });
    refresh();
    return actionOk("Proyecto actualizado.");
  } catch (error) {
    return failFrom(error, "No se pudo actualizar el proyecto.");
  }
}

export async function toggleChecklistAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  try {
    await toggleChecklistItem(
      session.user.id,
      text(form, "id"),
      Number(text(form, "index")),
    );
    refresh();
    return actionOk("Checklist actualizado.");
  } catch (error) {
    return failFrom(error, "No se pudo actualizar el checklist.");
  }
}

export async function createTaskAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const title = text(form, "title");
  if (!title) return actionFail("La tarea necesita un título.");

  try {
    await createTask(session.user.id, {
      title,
      clientId: optional(form, "clientId"),
      projectId: optional(form, "projectId"),
      notes: optional(form, "notes"),
      urgent: checked(form, "urgent"),
      important:
        text(form, "important") === "" ? true : checked(form, "important"),
      waitingOnClient: checked(form, "waitingOnClient"),
      dueAt: optional(form, "dueAt"),
    });
    refresh();
    return actionOk("Tarea creada.");
  } catch (error) {
    return failFrom(error, "No se pudo crear la tarea.");
  }
}

export async function updateTaskQuadrantAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  try {
    await updateTaskQuadrant(session.user.id, text(form, "id"), {
      urgent: text(form, "urgent") === "true",
      important: text(form, "important") === "true",
    });
    refresh();
    return actionOk("Tarea movida de cuadrante.");
  } catch (error) {
    return failFrom(error, "No se pudo mover la tarea.");
  }
}

export async function toggleTaskAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  try {
    const status = await toggleTask(session.user.id, text(form, "id"));
    refresh();
    return actionOk(status === "hecha" ? "Tarea completada." : "Tarea reabierta.");
  } catch (error) {
    return failFrom(error, "No se pudo actualizar la tarea.");
  }
}

export async function createDateAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  try {
    await createDate(session.user.id, {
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
  } catch (error) {
    return failFrom(error, "No se pudo guardar la fecha.");
  }
}

export async function createInboxAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const body = text(form, "body");
  if (!body) return actionFail("Escribe algo para guardar en la bandeja.");

  try {
    await createInboxItem(session.user.id, body);
    refresh();
    return actionOk("Guardado en la bandeja.");
  } catch (error) {
    return failFrom(error, "No se pudo guardar en la bandeja.");
  }
}

export async function resolveInboxAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  try {
    const converted = await resolveInboxItem(session.user.id, text(form, "id"), {
      mode: text(form, "mode"),
      clientId: optional(form, "clientId"),
    });
    refresh();
    return actionOk(
      converted ? "Pendiente convertido en tarea." : "Pendiente archivado.",
    );
  } catch (error) {
    return failFrom(error, "No se pudo resolver el pendiente.");
  }
}

export async function createResourceAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  try {
    await createResource(session.user.id, {
      clientId: text(form, "clientId"),
      projectId: optional(form, "projectId"),
      kind: text(form, "kind") || "otro",
      title: text(form, "title"),
      url: optional(form, "url"),
      notes: optional(form, "notes"),
    });
    refresh();
    return actionOk("Recurso guardado.");
  } catch (error) {
    return failFrom(error, "No se pudo guardar el recurso.");
  }
}

export async function createMeetingAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  try {
    await createMeeting(session.user.id, {
      clientId: text(form, "clientId"),
      title: text(form, "title"),
      heldAt: optional(form, "heldAt"),
      transcript: optional(form, "transcript"),
      summary: optional(form, "summary"),
      agreements: optional(form, "agreements"),
      recordingUrl: optional(form, "recordingUrl"),
    });
    refresh();
    return actionOk("Junta guardada.");
  } catch (error) {
    return failFrom(error, "No se pudo guardar la junta.");
  }
}

export async function meetingToTasksAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  try {
    await createTasksFromAgreements(
      session.user.id,
      text(form, "agreements"),
      optional(form, "clientId"),
    );
    refresh();
    return actionOk("Acuerdos convertidos en tareas.");
  } catch (error) {
    return failFrom(error, "No se pudieron convertir los acuerdos.");
  }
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

  try {
    await createCredential(session.user.id, key, {
      clientId: text(form, "clientId"),
      projectId: optional(form, "projectId"),
      kind: text(form, "kind") || "otro",
      label: text(form, "label"),
      url: optional(form, "url"),
      username: optional(form, "username"),
      password: optional(form, "password"),
      notes: optional(form, "notes"),
    });
    refresh();
    return actionOk("Acceso guardado y cifrado.");
  } catch (error) {
    return failFrom(error, "No se pudo guardar el acceso.");
  }
}

export async function revealCredentialAction(credentialId: string) {
  const session = await requireSession();
  const key = await getUnlockedVaultKey();
  if (!key) throw new Error("Bóveda bloqueada.");
  return revealCredential(session.user.id, credentialId, key);
}

export async function startTimerAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  try {
    await startTimer(session.user.id, text(form, "projectId"));
    refresh();
    return actionOk("Timer iniciado.");
  } catch (error) {
    return failFrom(error, "No se pudo iniciar el timer.");
  }
}

export async function stopTimerAction(_form?: FormData): Promise<ActionResult> {
  const session = await requireSession();
  try {
    await stopTimer(session.user.id);
    refresh();
    return actionOk("Timer detenido.");
  } catch (error) {
    return failFrom(error, "No se pudo detener el timer.");
  }
}

export async function addManualTimeAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  try {
    await addManualTime(session.user.id, {
      projectId: text(form, "projectId"),
      hours: Number(text(form, "hours") || "0"),
      minutes: Number(text(form, "minutes") || "0"),
      note: optional(form, "note"),
    });
    refresh();
    return actionOk("Horas registradas.");
  } catch (error) {
    return failFrom(error, "No se pudieron registrar las horas.");
  }
}

export async function signOutAction(_form?: FormData) {
  const { auth } = await import("@/lib/auth");
  const { headers } = await import("next/headers");
  await auth.api.signOut({ headers: await headers() });
  redirect("/auth/sign-in");
}
