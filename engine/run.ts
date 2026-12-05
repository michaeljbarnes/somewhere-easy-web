// Content engine: research -> write -> check -> revise, each step on its own model.
//
//   npm run engine -- "Lisbon" --market "the United States"
//
// Writes engine/output/<slug>.json for an editor to review. Nothing is published
// automatically.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { generateObject, generateText } from "ai";
import { MODELS } from "./models";
import { AUDIENCE, CHECK, RESEARCH, REVISE, WRITE } from "./prompts";
import { CheckResult, GuideDraft } from "./schema";

function arg(name: string, fallback?: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
}

const slugify = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");

async function main() {
  const name = process.argv[2];
  if (!name || name.startsWith("--")) {
    console.error('Usage: npm run engine -- "Destination name" [--market "the United States"] [--facts facts.json]');
    process.exit(1);
  }
  if (!process.env.AI_GATEWAY_API_KEY && !process.env.VERCEL_OIDC_TOKEN) {
    console.error("Set AI_GATEWAY_API_KEY (or run `vercel env pull`) first.");
    process.exit(1);
  }
  const market = arg("market", "the United States")!;
  const factsPath = arg("facts");
  // Facts come from the data feeds (advisory, weather, flights, prices). Optional for now.
  const facts = factsPath && existsSync(factsPath) ? await readFile(factsPath, "utf8") : "No feed data yet.";
  const slug = slugify(name);
  const context = `Destination: ${name}\n${AUDIENCE(market)}\n\nFacts from data feeds:\n${facts}`;

  console.log(`Research with ${MODELS.research}`);
  const research = await generateText({ model: MODELS.research, system: RESEARCH, prompt: context });

  console.log(`Write with ${MODELS.write}`);
  const draft = await generateObject({
    model: MODELS.write,
    schema: GuideDraft,
    system: WRITE,
    prompt: `${context}\n\nResearch notes:\n${research.text}`,
  });

  console.log(`Check with ${MODELS.check}`);
  const check = await generateObject({
    model: MODELS.check,
    schema: CheckResult,
    system: CHECK,
    prompt: `${context}\n\nResearch notes:\n${research.text}\n\nDraft:\n${JSON.stringify(draft.object, null, 2)}`,
  });

  let final = draft.object;
  const fixes = check.object.issues.filter((i) => i.severity !== "verify");
  if (fixes.length) {
    console.log(`Revise ${fixes.length} issues with ${MODELS.write}`);
    const revised = await generateObject({
      model: MODELS.write,
      schema: GuideDraft,
      system: REVISE,
      prompt: `Draft:\n${JSON.stringify(final, null, 2)}\n\nIssues:\n${JSON.stringify(fixes, null, 2)}`,
    });
    final = revised.object;
  }

  await mkdir("engine/output", { recursive: true });
  const out = `engine/output/${slug}.json`;
  await writeFile(
    out,
    JSON.stringify(
      {
        slug,
        name,
        market,
        generatedAt: new Date().toISOString(),
        models: MODELS,
        draft: final,
        toVerify: [...final.needsFreshCheck, ...check.object.issues.filter((i) => i.severity === "verify").map((i) => `${i.field}: ${i.issue}`)],
        research: research.text,
      },
      null,
      2,
    ),
  );
  console.log(`Saved ${out} for editor review.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
