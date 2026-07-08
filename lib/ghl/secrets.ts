const ENCRYPTION_ALGORITHM = "AES-GCM";
const PAYLOAD_ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;

function getEncryptionKeyBuffer() {
  const raw = process.env.GHL_TOKEN_ENCRYPTION_KEY?.trim();

  if (!raw) {
    return null;
  }

  const buffer = Buffer.from(raw, "base64");
  if (buffer.length !== 32) {
    throw new Error("GHL_TOKEN_ENCRYPTION_KEY must be a base64-encoded 32-byte key.");
  }

  return buffer;
}

export function hasGhlTokenEncryptionKey() {
  return Boolean(process.env.GHL_TOKEN_ENCRYPTION_KEY?.trim());
}

export async function encryptGhlToken(plainText: string) {
  const keyBytes = getEncryptionKeyBuffer();
  if (!keyBytes) {
    throw new Error("Missing GHL_TOKEN_ENCRYPTION_KEY.");
  }

  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const key = await crypto.subtle.importKey("raw", keyBytes, ENCRYPTION_ALGORITHM, false, ["encrypt"]);
  const encrypted = await crypto.subtle.encrypt(
    {
      name: ENCRYPTION_ALGORITHM,
      iv
    },
    key,
    new TextEncoder().encode(plainText)
  );

  const cipherBytes = new Uint8Array(encrypted);
  const tag = cipherBytes.slice(cipherBytes.length - 16);
  const ciphertext = cipherBytes.slice(0, cipherBytes.length - 16);

  return JSON.stringify({
    alg: PAYLOAD_ALGORITHM,
    iv: Buffer.from(iv).toString("base64"),
    tag: Buffer.from(tag).toString("base64"),
    ciphertext: Buffer.from(ciphertext).toString("base64")
  });
}

export async function decryptGhlToken(payload: string | null | undefined) {
  if (!payload) {
    return null;
  }

  const keyBytes = getEncryptionKeyBuffer();
  if (!keyBytes) {
    throw new Error("Missing GHL_TOKEN_ENCRYPTION_KEY.");
  }

  const normalizedPayload = payload.trim().startsWith("{")
    ? payload.trim()
    : `{${payload.trim().replace(/^\{?/, "").replace(/\}?$/, "")}}`;

  const parsed = JSON.parse(normalizedPayload) as {
    alg?: string;
    iv?: string;
    tag?: string;
    ciphertext?: string;
  };

  if (!parsed.iv || !parsed.tag || !parsed.ciphertext) {
    throw new Error("Invalid encrypted GHL token payload.");
  }

  const key = await crypto.subtle.importKey("raw", keyBytes, ENCRYPTION_ALGORITHM, false, ["decrypt"]);
  const cipherBytes = Buffer.concat([
    Buffer.from(parsed.ciphertext, "base64"),
    Buffer.from(parsed.tag, "base64")
  ]);

  const decrypted = await crypto.subtle.decrypt(
    {
      name: ENCRYPTION_ALGORITHM,
      iv: Buffer.from(parsed.iv, "base64")
    },
    key,
    cipherBytes
  );

  return Buffer.from(decrypted).toString("utf8");
}
