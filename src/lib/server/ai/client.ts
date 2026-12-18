import "server-only";
import type { z } from "zod";

export type Provider = {
  name: string;
  baseUrl: string;
  apiKey: string;
  model: string;
  reasoningEffort?: string;
};

export class AiUnavailableError extends Error {
  constructor(public readonly attempts: string[]) {
    super(`AI unavailable: ${attempts.join("; ")}`);
    this.name = "AiUnavailableError";
  }
}

// Only the API keys are required; URLs and models fall back to these.
export const DEFAULTS = {
  primary: {
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai/",
    model: "gemini-3.5-flash-lite",
  },
  fallback: {
    baseUrl: "https://api.groq.com/openai/v1",
    model: "openai/gpt-oss-120b",
  },
};

export function providersFromEnv(
  env: Record<string, string | undefined> = process.env,
): Provider[] {
  const list: Provider[] = [];
  const primaryModel = env.AI_PRIMARY_MODEL || DEFAULTS.primary.model;
  if (env.AI_PRIMARY_API_KEY && primaryModel) {
    list.push({
      name: "primary",
      baseUrl: env.AI_PRIMARY_BASE_URL || DEFAULTS.primary.baseUrl,
      apiKey: env.AI_PRIMARY_API_KEY,
      model: primaryModel,
      reasoningEffort: env.AI_PRIMARY_REASONING || undefined,
    });
  }
  if (env.AI_FALLBACK_API_KEY) {
    list.push({
      name: "fallback",
      baseUrl: env.AI_FALLBACK_BASE_URL || DEFAULTS.fallback.baseUrl,
      apiKey: env.AI_FALLBACK_API_KEY,
      model: env.AI_FALLBACK_MODEL || DEFAULTS.fallback.model,
      reasoningEffort: env.AI_FALLBACK_REASONING || undefined,
    });
  }
  return list;
}

type JsonRequest<T> = {
  name: string;
  system: string;
  user: string;
  jsonSchema: Record<string, unknown>;
  parse: z.ZodType<T>;
  timeoutMs?: number;
  providers?: Provider[];
  fetchImpl?: typeof fetch;
};

// Ask each provider in turn for a JSON answer matching the schema. The first valid answer wins.
export async function askJson<T>(req: JsonRequest<T>): Promise<{ data: T; provider: string }> {
  const providers = req.providers ?? providersFromEnv();
  const doFetch = req.fetchImpl ?? fetch;
  const attempts: string[] = [];

  if (providers.length === 0) throw new AiUnavailableError(["no AI provider configured"]);

  for (const provider of providers) {
    try {
      const res = await doFetch(`${provider.baseUrl.replace(/\/$/, "")}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${provider.apiKey}`,
        },
        body: JSON.stringify({
          model: provider.model,
          temperature: 0,
          ...(provider.reasoningEffort && { reasoning_effort: provider.reasoningEffort }),
          messages: [
            { role: "system", content: req.system },
            { role: "user", content: req.user },
          ],
          response_format: {
            type: "json_schema",
            json_schema: { name: req.name, schema: req.jsonSchema, strict: true },
          },
        }),
        signal: AbortSignal.timeout(req.timeoutMs ?? 10_000),
      });

      if (!res.ok) {
        attempts.push(`${provider.name}: HTTP ${res.status}`);
        continue;
      }

      const body = await res.json();
      const content: unknown = body?.choices?.[0]?.message?.content;
      if (typeof content !== "string") {
        attempts.push(`${provider.name}: empty response`);
        continue;
      }

      const parsed = req.parse.safeParse(JSON.parse(stripFences(content)));
      if (!parsed.success) {
        attempts.push(`${provider.name}: response didn't match schema`);
        continue;
      }
      return { data: parsed.data, provider: provider.name };
    } catch (err) {
      const reason = err instanceof Error ? err.name : "error";
      attempts.push(`${provider.name}: ${reason}`);
    }
  }

  console.warn("[ai]", attempts.join("; "));
  throw new AiUnavailableError(attempts);
}

// Some models wrap JSON in ```json fences even in JSON mode.
function stripFences(text: string) {
  return text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```$/, "")
    .trim();
}
