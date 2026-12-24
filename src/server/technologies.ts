import "server-only";

import { db } from "@/db";
import { technologies } from "@/db/schema";

export async function ensureTechnologies() {
  const existing = await db.select().from(technologies);
  if (existing.length > 0) return existing;
  const { TECHNOLOGY_CATALOG } = await import("@/lib/constants");
  await db.insert(technologies).values([...TECHNOLOGY_CATALOG]);
  return db.select().from(technologies);
}
