import "server-only";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  projectTechnologies,
  projects,
  technologies,
  timeEntries,
} from "@/db/schema";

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
