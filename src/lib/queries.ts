import { and, asc, desc, eq, gte, ilike, isNull, lte, or, sql } from "drizzle-orm";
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
  technologies,
  timeEntries,
} from "@/db/schema";
import { addDaysISO, todayISO } from "@/lib/format";

export async function ensureTechnologies() {
  const existing = await db.select().from(technologies);
  if (existing.length > 0) return existing;
  const { TECHNOLOGY_CATALOG } = await import("@/lib/constants");
  await db.insert(technologies).values([...TECHNOLOGY_CATALOG]);
  return db.select().from(technologies);
}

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

export async function getProjectTechnologies(projectId: string) {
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

export async function getResources(userId: string, clientId: string) {
  return db
    .select()
    .from(resources)
    .where(and(eq(resources.userId, userId), eq(resources.clientId, clientId)))
    .orderBy(desc(resources.createdAt));
}

export async function getCredentials(userId: string, clientId: string) {
  return db
    .select()
    .from(credentials)
    .where(
      and(eq(credentials.userId, userId), eq(credentials.clientId, clientId)),
    )
    .orderBy(asc(credentials.label));
}

export async function getMeetings(userId: string, clientId: string) {
  return db
    .select()
    .from(meetings)
    .where(and(eq(meetings.userId, userId), eq(meetings.clientId, clientId)))
    .orderBy(desc(meetings.heldAt));
}

export async function getInbox(userId: string) {
  return db
    .select()
    .from(inboxItems)
    .where(and(eq(inboxItems.userId, userId), eq(inboxItems.status, "abierta")))
    .orderBy(desc(inboxItems.createdAt));
}

export async function searchAll(userId: string, query: string) {
  const term = `%${query}%`;
  const [clientHits, projectHits, taskHits, resourceHits] = await Promise.all([
    db
      .select()
      .from(clients)
      .where(
        and(
          eq(clients.userId, userId),
          or(ilike(clients.name, term), ilike(clients.notes, term)),
        ),
      ),
    db
      .select()
      .from(projects)
      .where(
        and(
          eq(projects.userId, userId),
          or(
            ilike(projects.name, term),
            ilike(projects.domain, term),
            ilike(projects.liveUrl, term),
          ),
        ),
      ),
    db
      .select()
      .from(tasks)
      .where(and(eq(tasks.userId, userId), ilike(tasks.title, term))),
    db
      .select()
      .from(resources)
      .where(
        and(
          eq(resources.userId, userId),
          or(ilike(resources.title, term), ilike(resources.url, term)),
        ),
      ),
  ]);

  return { clientHits, projectHits, taskHits, resourceHits };
}

export async function getProductivityData(userId: string) {
  const [projectRows, timeRows, techRows] = await Promise.all([
    db.select().from(projects).where(eq(projects.userId, userId)),
    db.select().from(timeEntries).where(eq(timeEntries.userId, userId)),
    db
      .select({
        projectId: projectTechnologies.projectId,
        name: technologies.name,
      })
      .from(projectTechnologies)
      .innerJoin(
        technologies,
        eq(projectTechnologies.technologyId, technologies.id),
      )
      .innerJoin(projects, eq(projectTechnologies.projectId, projects.id))
      .where(eq(projects.userId, userId)),
  ]);

  return { projectRows, timeRows, techRows };
}

export async function touchClient(userId: string, clientId: string) {
  await db
    .update(clients)
    .set({ lastOpenedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(clients.userId, userId), eq(clients.id, clientId)));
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
