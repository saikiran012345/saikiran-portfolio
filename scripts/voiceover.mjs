// Generates the walkthrough narration, one MP3 per scene, into public/audio.
// Run with: npm run voice:narration
// It only needs running again when the narration text or the voice changes.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { scenes } from "../lib/content.ts";
import { elevenlabs, loadEnv, root } from "./env.mjs";

const { apiKey, voiceId } = loadEnv();
const outDir = path.join(root, "public", "audio");
await mkdir(outDir, { recursive: true });

let characters = 0;
// Optional: pass scene numbers to re-record only those, e.g. npm run voice:narration -- 5
const only = process.argv.slice(2).map(Number).filter(Boolean);
for (const [i, scene] of scenes.entries()) {
  if (only.length && !only.includes(i + 1)) continue;
  const response = await elevenlabs(apiKey, `/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
    method: "POST",
    body: JSON.stringify({ text: scene.narration, model_id: "eleven_multilingual_v2" }),
  });
  const file = path.join(outDir, `scene-${i + 1}.mp3`);
  await writeFile(file, Buffer.from(await response.arrayBuffer()));
  characters += scene.narration.length;
  console.log(`Saved scene ${i + 1} of ${scenes.length}: ${scene.kicker}`);
}

console.log(`\nDone. ${characters} characters of narration generated. Reload the site to hear it.`);
