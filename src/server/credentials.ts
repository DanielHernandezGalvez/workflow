import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { credentials } from "@/db/schema";
import { requireClient } from "@/server/clients";
import { decryptText, encryptText } from "@/lib/vault-crypto";

export async function getCredentials(userId: string, clientId: string) {
  return db
    .select()
    .from(credentials)
    .where(
      and(eq(credentials.userId, userId), eq(credentials.clientId, clientId)),
    )
    .orderBy(asc(credentials.label));
}

export async function createCredential(
  userId: string,
  key: Buffer,
  input: {
    clientId: string;
    projectId?: string | null;
    kind?: string;
    label: string;
    url?: string | null;
    username?: string | null;
    password?: string | null;
    notes?: string | null;
  },
) {
  await requireClient(userId, input.clientId);
  await db.insert(credentials).values({
    userId,
    clientId: input.clientId,
    projectId: input.projectId,
    kind: input.kind || "otro",
    label: input.label,
    url: input.url,
    usernameEnc: input.username ? encryptText(input.username, key) : null,
    passwordEnc: input.password ? encryptText(input.password, key) : null,
    notesEnc: input.notes ? encryptText(input.notes, key) : null,
  });
}

export async function revealCredential(
  userId: string,
  credentialId: string,
  key: Buffer,
) {
  const [row] = await db
    .select()
    .from(credentials)
    .where(
      and(eq(credentials.id, credentialId), eq(credentials.userId, userId)),
    )
    .limit(1);
  if (!row) throw new Error("Acceso no encontrado.");

  return {
    username: row.usernameEnc ? decryptText(row.usernameEnc, key) : "",
    password: row.passwordEnc ? decryptText(row.passwordEnc, key) : "",
    notes: row.notesEnc ? decryptText(row.notesEnc, key) : "",
  };
}
