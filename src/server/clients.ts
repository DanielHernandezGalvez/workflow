import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { clients, projects } from "@/db/schema";
import { buildChecklist } from "@/server/checklist";

export async function getClients(userId: string) {
  return db
    .select()
    .from(clients)
    .where(eq(clients.userId, userId))
    .orderBy(asc(clients.name));
}

export async function getClient(userId: string, clientId: string) {
  const [client] = await db
    .select()
    .from(clients)
    .where(and(eq(clients.userId, userId), eq(clients.id, clientId)))
    .limit(1);
  return client ?? null;
}

export async function requireClient(userId: string, clientId: string) {
  const client = await getClient(userId, clientId);
  if (!client) throw new Error("Cliente no encontrado.");
  return client;
}

export async function touchClient(userId: string, clientId: string) {
  await db
    .update(clients)
    .set({ lastOpenedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(clients.userId, userId), eq(clients.id, clientId)));
}

export async function createClientWithProject(
  userId: string,
  input: {
    name: string;
    status?: string;
    contactName?: string | null;
    phone?: string | null;
    email?: string | null;
    whatsappUrl?: string | null;
    notes?: string | null;
    projectName?: string;
    projectType?: string;
    liveUrl?: string | null;
    hosting?: string | null;
    domain?: string | null;
    startedAt?: string | null;
  },
) {
  const type = input.projectType || "sitio";
  const projectName = input.projectName || `Sitio de ${input.name}`;

  return db.transaction(async (tx) => {
    const [client] = await tx
      .insert(clients)
      .values({
        userId,
        name: input.name,
        status: input.status || "activo",
        contactName: input.contactName,
        phone: input.phone,
        email: input.email,
        whatsappUrl: input.whatsappUrl,
        notes: input.notes,
      })
      .returning();

    await tx.insert(projects).values({
      userId,
      clientId: client.id,
      name: projectName,
      type,
      status: "brief",
      liveUrl: input.liveUrl,
      hosting: input.hosting,
      domain: input.domain,
      checklist: buildChecklist(type),
      startedAt: input.startedAt,
    });

    return client;
  });
}

export async function updateClient(
  userId: string,
  clientId: string,
  input: {
    name: string;
    status?: string;
    contactName?: string | null;
    phone?: string | null;
    email?: string | null;
    whatsappUrl?: string | null;
    collaboratorNotes?: string | null;
    notes?: string | null;
  },
) {
  await requireClient(userId, clientId);
  await db
    .update(clients)
    .set({
      name: input.name,
      status: input.status || "activo",
      contactName: input.contactName,
      phone: input.phone,
      email: input.email,
      whatsappUrl: input.whatsappUrl,
      collaboratorNotes: input.collaboratorNotes,
      notes: input.notes,
      updatedAt: new Date(),
    })
    .where(and(eq(clients.id, clientId), eq(clients.userId, userId)));
}
