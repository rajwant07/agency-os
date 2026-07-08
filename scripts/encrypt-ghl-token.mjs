const token = process.argv[2]?.trim();

if (!token) {
  throw new Error("Usage: node scripts/encrypt-ghl-token.mjs <GHL_PRIVATE_INTEGRATION_TOKEN>");
}

const rawKey = process.env.GHL_TOKEN_ENCRYPTION_KEY?.trim();

if (!rawKey) {
  throw new Error("Missing GHL_TOKEN_ENCRYPTION_KEY.");
}

const keyBytes = Buffer.from(rawKey, "base64");
if (keyBytes.length !== 32) {
  throw new Error("GHL_TOKEN_ENCRYPTION_KEY must be a base64-encoded 32-byte key.");
}

const iv = crypto.getRandomValues(new Uint8Array(12));
const key = await crypto.subtle.importKey("raw", keyBytes, "AES-GCM", false, ["encrypt"]);
const encrypted = await crypto.subtle.encrypt(
  {
    name: "AES-GCM",
    iv
  },
  key,
  new TextEncoder().encode(token)
);

const cipherBytes = new Uint8Array(encrypted);
const tag = cipherBytes.slice(cipherBytes.length - 16);
const ciphertext = cipherBytes.slice(0, cipherBytes.length - 16);

console.log(
  JSON.stringify({
    alg: "aes-256-gcm",
    iv: Buffer.from(iv).toString("base64"),
    tag: Buffer.from(tag).toString("base64"),
    ciphertext: Buffer.from(ciphertext).toString("base64")
  })
);
