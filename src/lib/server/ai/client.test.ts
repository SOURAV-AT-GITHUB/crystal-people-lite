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
  it("skips providers with missing settings", () => {
    const list = providersFromEnv({
      AI_PRIMARY_BASE_URL: "https://a.test",
      AI_PRIMARY_API_KEY: "k",
      AI_PRIMARY_MODEL: "",
      AI_FALLBACK_BASE_URL: "https://b.test",
      AI_FALLBACK_API_KEY: "k2",
      AI_FALLBACK_MODEL: "m2",
    });
    expect(list.map((p) => p.name)).toEqual(["fallback"]);
  });
});
