import "server-only";
import type { z } from "zod";

export type Provider = {
  name: string;
  baseUrl: string;
  apiKey: string;
  model: string;
};

export class AiUnavailableError extends Error {
  constructor(public readonly attempts: string[]) {
    super(`AI unavailable: ${attempts.join("; ")}`);
    this.name = "AiUnavailableError";
  }
}

export function providersFromEnv(
  env: Record<string, string | undefined> = process.env,
): Provider[] {
  const list: Provider[] = [];
  if (env.AI_PRIMARY_API_KEY && env.AI_PRIMARY_MODEL && env.AI_PRIMARY_BASE_URL) {
    list.push({
      name: "primary",
      baseUrl: env.AI_PRIMARY_BASE_URL,
      apiKey: env.AI_PRIMARY_API_KEY,
      model: env.AI_PRIMARY_MODEL,
    });
  }
  if (env.AI_FALLBACK_API_KEY && env.AI_FALLBACK_MODEL && env.AI_FALLBACK_BASE_URL) {
    list.push({
      name: "fallback",
      baseUrl: env.AI_FALLBACK_BASE_URL,
      apiKey: env.AI_FALLBACK_API_KEY,
      model: env.AI_FALLBACK_MODEL,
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
