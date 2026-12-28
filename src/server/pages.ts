import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { pages } from "@/db/schema";

export async function getPages(userId: string) {
  return db
    .select()
    .from(pages)
    .where(eq(pages.userId, userId))
    .orderBy(asc(pages.title));
}

export async function getPage(userId: string, pageId: string) {
  const [page] = await db
    .select()
    .from(pages)
    .where(and(eq(pages.userId, userId), eq(pages.id, pageId)))
    .limit(1);
  return page ?? null;
}

export async function requirePage(userId: string, pageId: string) {
  const page = await getPage(userId, pageId);
  if (!page) throw new Error("Página no encontrada.");
  return page;
}

export async function createPage(
  userId: string,
  input: { title: string; icon?: string | null; notes?: string | null; parentId?: string | null },
) {
  const [page] = await db
    .insert(pages)
    .values({
      userId,
      title: input.title,
      icon: input.icon,
      notes: input.notes,
      parentId: input.parentId,
    })
    .returning();
  return page;
}

export async function updatePage(
  userId: string,
  pageId: string,
  input: { title: string; icon?: string | null; notes?: string | null },
) {
  await requirePage(userId, pageId);
  await db
    .update(pages)
    .set({
      title: input.title,
      icon: input.icon,
      notes: input.notes,
      updatedAt: new Date(),
    })
    .where(and(eq(pages.id, pageId), eq(pages.userId, userId)));
}
