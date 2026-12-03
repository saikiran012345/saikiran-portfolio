// Lists Indian-accent English voices: those already in your account, then the shared library.
// Run with: npm run voice:find
import { elevenlabs, loadEnv } from "./env.mjs";

const { apiKey, voiceId } = loadEnv();
const show = (v) =>
  console.log(
    [v.voice_id, v.name, v.gender ?? v.labels?.gender, v.age ?? v.labels?.age, v.accent ?? v.labels?.accent, v.use_case ?? v.labels?.use_case, v.descriptive ?? v.labels?.descriptive ?? v.labels?.description]
      .map((x) => x ?? "-")
      .join(" | "),
  );

console.log(`Current voice: ${voiceId}\n\nIn your account:`);
try {
  const mine = await (await elevenlabs(apiKey, "/v2/voices?page_size=100")).json();
  const indian = mine.voices.filter((v) => /india/i.test(JSON.stringify(v.labels ?? {}) + (v.description ?? "")));
  indian.length ? indian.forEach(show) : console.log(`(none with an Indian accent among ${mine.voices.length} voices)`);
} catch (error) {
  console.log(`Could not list account voices: ${error.message.split("\n").slice(0, 2).join(" ")}`);
}

console.log("\nShared library (Indian accent, English, conversational, most used first):");
try {
  const query = new URLSearchParams({ accent: "indian", language: "en", use_cases: "conversational", page_size: "25", sort: "usage_character_count_1y" });
  const shared = await (await elevenlabs(apiKey, `/v1/shared-voices?${query}`)).json();
  shared.voices.forEach((v) => {
    show(v);
    console.log(`    owner ${v.public_owner_id} | free tier: ${v.free_users_allowed} | ${String(v.description ?? "").slice(0, 140)}`);
  });
} catch (error) {
  console.log(`Could not search the library: ${error.message.split("\n").slice(0, 2).join(" ")}`);
}
