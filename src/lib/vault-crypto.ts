import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";

const KEY_LENGTH = 32;

export function createSalt() {
  return randomBytes(16).toString("base64");
}

export function deriveVaultKey(passphrase: string, salt: string) {
  return scryptSync(passphrase, Buffer.from(salt, "base64"), KEY_LENGTH);
}

export function createVerifier(key: Buffer) {
  return createHash("sha256").update(key).digest("base64");
}

export function verifyKey(key: Buffer, verifier: string) {
  const actual = Buffer.from(createVerifier(key), "base64");
  const expected = Buffer.from(verifier, "base64");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function encryptText(plain: string, key: Buffer) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString("base64");
}

export function decryptText(payload: string, key: Buffer) {
  const buffer = Buffer.from(payload, "base64");
  const iv = buffer.subarray(0, 12);
  const tag = buffer.subarray(12, 28);
  const encrypted = buffer.subarray(28);
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString(
    "utf8",
  );
}

export function wrapVaultKey(key: Buffer, secret: string) {
  const wrappingKey = createHash("sha256").update(secret).digest();
  return encryptText(key.toString("base64"), wrappingKey);
}

export function unwrapVaultKey(payload: string, secret: string) {
  const wrappingKey = createHash("sha256").update(secret).digest();
  return Buffer.from(decryptText(payload, wrappingKey), "base64");
}
