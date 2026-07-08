import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const rl = readline.createInterface({ input, output });

async function prompt(label) {
  const value = (await rl.question(label)).trim();
  if (!value) {
    throw new Error(`Missing value for: ${label}`);
  }
  return value;
}

try {
  const rawKey = await prompt("Enter GHL_TOKEN_ENCRYPTION_KEY (base64 32-byte key): ");
  const token = await prompt("Enter client GHL PI token: ");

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
    "\nEncrypted value for Supabase:\n" +
      JSON.stringify({
        alg: "aes-256-gcm",
        iv: Buffer.from(iv).toString("base64"),
        tag: Buffer.from(tag).toString("base64"),
        ciphertext: Buffer.from(ciphertext).toString("base64")
      })
  );
} finally {
  rl.close();
}
