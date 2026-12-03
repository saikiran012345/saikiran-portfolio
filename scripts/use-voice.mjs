// Adds a shared-library voice to your account and makes it the site's voice.
// Run with: node scripts/use-voice.mjs <voice_id> <public_owner_id> "<name>"
// Then regenerate: npm run voice:narration && npm run voice:agent
import { readFile, writeFile } from "node:fs/promises";
import { elevenlabs, envFile, loadEnv } from "./env.mjs";

const [voiceId, ownerId, name = "Site voice"] = process.argv.slice(2);
if (!voiceId || !ownerId) {
  console.error('Usage: node scripts/use-voice.mjs <voice_id> <public_owner_id> "<name>"');
  process.exit(1);
}

const { apiKey } = loadEnv();
let finalId = voiceId;
try {
  const added = await (
    await elevenlabs(apiKey, `/v1/voices/add/${ownerId}/${voiceId}`, { method: "POST", body: JSON.stringify({ new_name: name }) })
  ).json();
  finalId = added.voice_id ?? voiceId;
  console.log(`Added "${name}" to your ElevenLabs voices.`);
} catch (error) {
  // Already in the account is fine; anything else is reported and we still try the voice directly.
  console.log(`Could not add the voice (it may already be in your account):\n${error.message}\n`);
}

const current = await readFile(envFile, "utf8");
const line = `ELEVENLABS_VOICE_ID=${finalId}`;
await writeFile(
  envFile,
  /^ELEVENLABS_VOICE_ID=.*$/m.test(current) ? current.replace(/^ELEVENLABS_VOICE_ID=.*$/m, line) : `${current.trimEnd()}\n${line}\n`,
);
console.log(`Site voice set to ${finalId} in .env.local.`);
