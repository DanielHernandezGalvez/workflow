import "server-only";

import { cookies } from "next/headers";
import {
  getVaultProfile as readVaultProfile,
  insertVaultProfile,
} from "@/server/vault-profile";
import {
  createSalt,
  createVerifier,
  deriveVaultKey,
  unwrapVaultKey,
  verifyKey,
  wrapVaultKey,
} from "@/lib/vault-crypto";

const COOKIE = "selftrack_vault";
const MAX_AGE = 60 * 20;

function cookieSecret() {
  return process.env.VAULT_COOKIE_SECRET ?? process.env.BETTER_AUTH_SECRET ?? "";
}

export async function getVaultProfile(userId: string) {
  return readVaultProfile(userId);
}

export async function setupVault(userId: string, passphrase: string) {
  const salt = createSalt();
  const key = deriveVaultKey(passphrase, salt);
  await insertVaultProfile(userId, {
    salt,
    verifier: createVerifier(key),
  });
  await setVaultCookie(key);
}

export async function unlockVault(userId: string, passphrase: string) {
  const profile = await getVaultProfile(userId);
  if (!profile) {
    throw new Error("La bóveda todavía no está configurada.");
  }
  const key = deriveVaultKey(passphrase, profile.salt);
  if (!verifyKey(key, profile.verifier)) {
    throw new Error("Frase de bóveda incorrecta.");
  }
  await setVaultCookie(key);
}

export async function lockVault() {
  const store = await cookies();
  store.delete(COOKIE);
}

export async function getUnlockedVaultKey() {
  const store = await cookies();
  const payload = store.get(COOKIE)?.value;
  if (!payload) return null;
  try {
    return unwrapVaultKey(payload, cookieSecret());
  } catch {
    return null;
  }
}

async function setVaultCookie(key: Buffer) {
  const store = await cookies();
  store.set(COOKIE, wrapVaultKey(key, cookieSecret()), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE,
    path: "/",
  });
}
