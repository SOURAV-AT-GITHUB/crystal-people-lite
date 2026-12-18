/**
 * Checks the AI settings in .env.local.
 *
 *   npm run ai:check
 *
 * Lists the models the primary key can see (handy for picking AI_PRIMARY_MODEL), then sends one
 * tiny JSON request to each configured provider.
 */
import { z } from "zod";
import { askJson, DEFAULTS, providersFromEnv } from "@/lib/server/ai/client";

async function listModels(baseUrl: string, apiKey: string) {
  const res = await fetch(`${baseUrl.replace(/\/$/, "")}/models`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!res.ok) return `HTTP ${res.status}`;
  const body = await res.json();
  const ids: string[] = (body.data ?? []).map((m: { id: string }) => m.id.replace(/^models\//, ""));
  return ids.filter((id) => /flash|gpt-oss|llama|qwen/i.test(id)).join("\n    ");
}

const SETTINGS = [
  "AI_PRIMARY_BASE_URL",
  "AI_PRIMARY_API_KEY",
  "AI_PRIMARY_MODEL",
  "AI_FALLBACK_BASE_URL",
  "AI_FALLBACK_API_KEY",
  "AI_FALLBACK_MODEL",
];

async function main() {
  const { AI_PRIMARY_API_KEY, AI_PRIMARY_MODEL } = process.env;
  const AI_PRIMARY_BASE_URL = process.env.AI_PRIMARY_BASE_URL || DEFAULTS.primary.baseUrl;

  // Show which settings are present, never their values.
  console.log("Settings:");
  for (const name of SETTINGS) {
    const value = process.env[name];
    console.log(`  ${value ? "✓" : "✗"} ${name}${value ? "" : " (not set, using default)"}`);
  }
  console.log();

  if (AI_PRIMARY_BASE_URL && AI_PRIMARY_API_KEY) {
    console.log(
      "Models visible to the primary key:\n    " +
        (await listModels(AI_PRIMARY_BASE_URL, AI_PRIMARY_API_KEY)),
    );
    if (!AI_PRIMARY_MODEL) console.log(`\n→ Using default model ${DEFAULTS.primary.model}.`);
  } else {
    console.log("Primary provider not configured (AI_PRIMARY_BASE_URL / AI_PRIMARY_API_KEY).");
  }

  const providers = providersFromEnv();
  if (providers.length === 0) {
    console.log("\n✗ No complete provider configured yet.");
    process.exit(1);
  }

  let failed = 0;
  console.log();
  for (const provider of providers) {
    const started = Date.now();
    try {
      const { data } = await askJson({
        name: "ping",
        system: "Reply with JSON only.",
        user: 'Return {"ok": true, "word": "<any fruit>"}.',
        jsonSchema: {
          type: "object",
          additionalProperties: false,
          required: ["ok", "word"],
          properties: { ok: { type: "boolean" }, word: { type: "string" } },
        },
        parse: z.object({ ok: z.boolean(), word: z.string() }),
        providers: [provider],
        timeoutMs: 20_000,
      });
      console.log(
        `✓ ${provider.name} (${provider.model}): ${JSON.stringify(data)} in ${Date.now() - started} ms`,
      );
    } catch (err) {
      failed++;
      console.log(
        `✗ ${provider.name} (${provider.model}): ${err instanceof Error ? err.message : err}`,
      );
    }
  }
  process.exit(failed ? 1 : 0);
}

main().catch((err) => {
  console.error("✗", err instanceof Error ? err.message : err);
  process.exit(1);
});
