import { describe, expect, it } from "vitest";
import {
  createSalt,
  createVerifier,
  decryptText,
  deriveVaultKey,
  encryptText,
  unwrapVaultKey,
  verifyKey,
  wrapVaultKey,
} from "@/lib/vault-crypto";

describe("vault-crypto", () => {
  it("deriva la misma llave con la misma frase y salt", () => {
    const salt = createSalt();
    const first = deriveVaultKey("frase-secreta", salt);
    const second = deriveVaultKey("frase-secreta", salt);
    expect(first.equals(second)).toBe(true);
  });

  it("acepta la frase correcta y rechaza otra", () => {
    const salt = createSalt();
    const key = deriveVaultKey("frase-secreta", salt);
    const verifier = createVerifier(key);
    expect(verifyKey(key, verifier)).toBe(true);
    expect(verifyKey(deriveVaultKey("otra-frase", salt), verifier)).toBe(false);
  });

  it("cifra y descifra un texto", () => {
    const key = deriveVaultKey("frase-secreta", createSalt());
    const payload = encryptText("cpanel-secret", key);
    expect(payload).not.toContain("cpanel-secret");
    expect(decryptText(payload, key)).toBe("cpanel-secret");
  });

  it("falla al descifrar con otra llave", () => {
    const salt = createSalt();
    const payload = encryptText("dato", deriveVaultKey("uno", salt));
    expect(() => decryptText(payload, deriveVaultKey("dos", salt))).toThrow();
  });

  it("envuelve y recupera la llave de bóveda", () => {
    const key = deriveVaultKey("frase-secreta", createSalt());
    const wrapped = wrapVaultKey(key, "cookie-secret");
    expect(unwrapVaultKey(wrapped, "cookie-secret").equals(key)).toBe(true);
  });
});
