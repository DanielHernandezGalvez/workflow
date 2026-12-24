import "server-only";

import { and, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { clients, projects, resources, tasks } from "@/db/schema";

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
