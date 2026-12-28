"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { actionFail, actionOk, type ActionResult } from "@/lib/action-result";
import { requireSession } from "@/lib/session";
import { createDatabase, createProperty } from "@/server/databases";
import { createDate } from "@/server/dates";
import { createPage, updatePage } from "@/server/pages";
import {
  createRow,
  moveRowStatus,
  setRowValue,
  toggleRowDone,
} from "@/server/rows";
import { addManualTime, startTimer, stopTimer } from "@/server/timer";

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

function failFrom(error: unknown, fallback: string): ActionResult {
  return actionFail(error instanceof Error ? error.message : fallback);
}

export async function createPageAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const title = text(form, "title");
  if (!title) return actionFail("La página necesita un título.");
  try {
    const page = await createPage(session.user.id, {
      title,
      icon: optional(form, "icon"),
      notes: optional(form, "notes"),
    });
    refresh();
    return actionOk("Página creada.", `/espacio/${page.id}`);
  } catch (error) {
    return failFrom(error, "No se pudo crear la página.");
  }
}

export async function updatePageAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  try {
    await updatePage(session.user.id, text(form, "id"), {
      title: text(form, "title"),
      icon: optional(form, "icon"),
      notes: optional(form, "notes"),
    });
    refresh();
    return actionOk("Página actualizada.");
  } catch (error) {
    return failFrom(error, "No se pudo actualizar la página.");
  }
}

export async function createDatabaseAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const name = text(form, "name");
  if (!name) return actionFail("La base necesita un nombre.");
  try {
    const database = await createDatabase(session.user.id, {
      name,
      pageId: optional(form, "pageId"),
    });
    refresh();
    return actionOk("Base creada.", `/bases/${database.id}`);
  } catch (error) {
    return failFrom(error, "No se pudo crear la base.");
  }
}

export async function createPropertyAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const name = text(form, "name");
  if (!name) return actionFail("El campo necesita un nombre.");
  try {
    await createProperty(session.user.id, {
      databaseId: text(form, "databaseId"),
      name,
      type: text(form, "type") || "text",
      options: text(form, "options")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    });
    refresh();
    return actionOk("Campo agregado.");
  } catch (error) {
    return failFrom(error, "No se pudo agregar el campo.");
  }
}

export async function createRowAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const title = text(form, "title");
  if (!title) return actionFail("El post-it necesita un título.");
  try {
    await createRow(session.user.id, text(form, "databaseId"), title);
    refresh();
    return actionOk("Post-it creado.");
  } catch (error) {
    return failFrom(error, "No se pudo crear el post-it.");
  }
}

export async function setRowValueAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  try {
    const type = text(form, "type");
    const raw =
      type === "checkbox"
        ? text(form, "value") === "true" || text(form, "value") === "on"
        : optional(form, "value");
    await setRowValue(
      session.user.id,
      text(form, "rowId"),
      text(form, "propertyId"),
      raw,
    );
    refresh();
    return actionOk("Campo actualizado.");
  } catch (error) {
    return failFrom(error, "No se pudo actualizar el campo.");
  }
}

export async function toggleRowDoneAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  try {
    const done = await toggleRowDone(session.user.id, text(form, "rowId"));
    refresh();
    return actionOk(done ? "Post-it marcado como hecho." : "Post-it reabierto.");
  } catch (error) {
    return failFrom(error, "No se pudo marcar el post-it.");
  }
}

export async function moveRowStatusAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  try {
    await moveRowStatus(
      session.user.id,
      text(form, "rowId"),
      text(form, "optionId"),
    );
    refresh();
    return actionOk("Post-it movido.");
  } catch (error) {
    return failFrom(error, "No se pudo mover el post-it.");
  }
}

export async function startTimerAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  try {
    await startTimer(session.user.id, text(form, "rowId"));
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
      rowId: text(form, "rowId"),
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

export async function createDateAction(form: FormData): Promise<ActionResult> {
  const session = await requireSession();
  const title = text(form, "title");
  const occursOn = text(form, "occursOn");
  if (!title || !occursOn) return actionFail("La fecha necesita título y día.");
  try {
    await createDate(session.user.id, {
      title,
      kind: text(form, "kind") || "dominio",
      occursOn,
      recurrence: text(form, "recurrence") || "none",
      notes: optional(form, "notes"),
    });
    refresh();
    return actionOk("Fecha guardada.");
  } catch (error) {
    return failFrom(error, "No se pudo guardar la fecha.");
  }
}

export async function signOutAction(_form?: FormData) {
  const { auth } = await import("@/lib/auth");
  const { headers } = await import("next/headers");
  await auth.api.signOut({ headers: await headers() });
  redirect("/auth/sign-in");
}
