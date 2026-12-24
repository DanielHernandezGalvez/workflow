import "server-only";

import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  projectTechnologies,
  projects,
  technologies,
} from "@/db/schema";
import { buildChecklist, parseChecklist } from "@/server/checklist";
import { requireClient } from "@/server/clients";

export async function getProjects(userId: string, clientId?: string) {
  return db
    .select()
    .from(projects)
    .where(
      clientId
        ? and(eq(projects.userId, userId), eq(projects.clientId, clientId))
        : eq(projects.userId, userId),
    )
    .orderBy(desc(projects.updatedAt));
}

export async function getProject(userId: string, projectId: string) {
  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.userId, userId), eq(projects.id, projectId)))
    .limit(1);
  return project ?? null;
}

export async function requireProject(userId: string, projectId: string) {
  const project = await getProject(userId, projectId);
  if (!project) throw new Error("Proyecto no encontrado.");
  return project;
}

export async function getProjectTechnologies(userId: string, projectId: string) {
  await requireProject(userId, projectId);
  return db
    .select({
      id: technologies.id,
      slug: technologies.slug,
      name: technologies.name,
    })
    .from(projectTechnologies)
    .innerJoin(
      technologies,
      eq(projectTechnologies.technologyId, technologies.id),
    )
    .where(eq(projectTechnologies.projectId, projectId));
}

export async function createProject(
  userId: string,
  input: {
    clientId: string;
    name: string;
    type?: string;
    status?: string;
    liveUrl?: string | null;
    stagingUrl?: string | null;
    hosting?: string | null;
    domain?: string | null;
    startedAt?: string | null;
  },
) {
  await requireClient(userId, input.clientId);
  const type = input.type || "sitio";
  const [project] = await db
    .insert(projects)
    .values({
      userId,
      clientId: input.clientId,
      name: input.name,
      type,
      status: input.status || "brief",
      liveUrl: input.liveUrl,
      stagingUrl: input.stagingUrl,
      hosting: input.hosting,
      domain: input.domain,
      startedAt: input.startedAt,
      checklist: buildChecklist(type),
    })
    .returning();
  return project;
}

export async function updateProject(
  userId: string,
  projectId: string,
  input: {
    name: string;
    type?: string;
    status?: string;
    liveUrl?: string | null;
    stagingUrl?: string | null;
    hosting?: string | null;
    domain?: string | null;
    startedAt?: string | null;
    deliveredAt?: string | null;
    technologyIds: string[];
  },
) {
  await requireProject(userId, projectId);

  await db.transaction(async (tx) => {
    await tx
      .update(projects)
      .set({
        name: input.name,
        type: input.type || "sitio",
        status: input.status || "brief",
        liveUrl: input.liveUrl,
        stagingUrl: input.stagingUrl,
        hosting: input.hosting,
        domain: input.domain,
        startedAt: input.startedAt,
        deliveredAt: input.deliveredAt,
        updatedAt: new Date(),
      })
      .where(and(eq(projects.id, projectId), eq(projects.userId, userId)));

    await tx
      .delete(projectTechnologies)
      .where(eq(projectTechnologies.projectId, projectId));

    if (input.technologyIds.length) {
      await tx.insert(projectTechnologies).values(
        input.technologyIds.map((technologyId) => ({
          projectId,
          technologyId,
        })),
      );
    }
  });
}

export async function toggleChecklistItem(
  userId: string,
  projectId: string,
  index: number,
) {
  const project = await requireProject(userId, projectId);
  if (!project.checklist) {
    throw new Error("No hay checklist para actualizar.");
  }

  const items = parseChecklist(project.checklist);
  if (!items[index]) throw new Error("Ese paso no existe.");
  items[index].done = !items[index].done;

  await db
    .update(projects)
    .set({ checklist: JSON.stringify(items), updatedAt: new Date() })
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)));
}
