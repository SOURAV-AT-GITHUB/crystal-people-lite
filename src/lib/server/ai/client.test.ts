import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

vi.mock("server-only", () => ({}));
const { askJson, AiUnavailableError, providersFromEnv } = await import("./client");

const providers = [
  { name: "primary", baseUrl: "https://a.test/v1/", apiKey: "k1", model: "m1" },
  { name: "fallback", baseUrl: "https://b.test/v1", apiKey: "k2", model: "m2" },
];

const request = {
  name: "test",
  system: "sys",
  user: "usr",
  jsonSchema: { type: "object" },
  parse: z.object({ ok: z.boolean() }),
  providers,
};

function reply(content: string, status = 200) {
  return new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status });
}

describe("askJson", () => {
  it("returns the primary provider's answer", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(reply('{"ok":true}'));
    const result = await askJson({ ...request, fetchImpl });
    expect(result).toEqual({ data: { ok: true }, provider: "primary" });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(fetchImpl.mock.calls[0][0]).toBe("https://a.test/v1/chat/completions");
  });

  it("falls back when the primary fails", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(new Response("rate limited", { status: 429 }))
      .mockResolvedValueOnce(reply('{"ok":false}'));
    const result = await askJson({ ...request, fetchImpl });
    expect(result.provider).toBe("fallback");
    expect(fetchImpl.mock.calls[1][0]).toBe("https://b.test/v1/chat/completions");
  });

  it("falls back when the answer doesn't match the schema", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(reply('{"ok":"yes"}'))
      .mockResolvedValueOnce(reply('```json\n{"ok":true}\n```'));
    expect((await askJson({ ...request, fetchImpl })).data).toEqual({ ok: true });
  });

  it("throws AiUnavailableError when every provider fails", async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new DOMException("timed out", "TimeoutError"));
    await expect(askJson({ ...request, fetchImpl })).rejects.toBeInstanceOf(AiUnavailableError);
  });

  it("throws when nothing is configured", async () => {
    await expect(askJson({ ...request, providers: [] })).rejects.toBeInstanceOf(AiUnavailableError);
  });
});

describe("providersFromEnv", () => {
  it("needs only the API keys and fills in defaults", () => {
    const list = providersFromEnv({ AI_PRIMARY_API_KEY: "k1", AI_FALLBACK_API_KEY: "k2" });
    expect(list.map((p) => [p.name, p.model])).toEqual([
      ["primary", "gemini-3.5-flash-lite"],
      ["fallback", "openai/gpt-oss-120b"],
    ]);
    expect(list[0].baseUrl).toContain("generativelanguage.googleapis.com");
  });

  it("skips a provider without a key and honours overrides", () => {
    const list = providersFromEnv({
      AI_FALLBACK_API_KEY: "k2",
      AI_FALLBACK_MODEL: "openai/gpt-oss-20b",
      AI_FALLBACK_REASONING: "low",
    });
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ model: "openai/gpt-oss-20b", reasoningEffort: "low" });
  });
});
