import "server-only";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { vaultProfiles } from "@/db/schema";

export async function getVaultProfile(userId: string) {
  const [profile] = await db
    .select()
    .from(vaultProfiles)
    .where(eq(vaultProfiles.userId, userId))
    .limit(1);
  return profile ?? null;
}

export async function insertVaultProfile(
  userId: string,
  input: { salt: string; verifier: string },
) {
  await db.insert(vaultProfiles).values({
    userId,
    salt: input.salt,
    verifier: input.verifier,
  });
}
