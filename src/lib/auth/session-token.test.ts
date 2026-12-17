import { describe, expect, it } from "vitest";
import { sealSession, unsealSession } from "./session-token";

const secret = "test-secret-that-is-at-least-32-characters-long";
const payload = { employeeId: "6f1c2b9e-1d2a-4c3b-9e8f-0a1b2c3d4e5f", role: "manager" as const };

describe("session token", () => {
  it("round-trips a payload", async () => {
    const token = await sealSession(payload, secret);
    expect(token).not.toContain(payload.employeeId);
    expect(await unsealSession(token, secret)).toEqual(payload);
  });

  it("rejects a missing token", async () => {
    expect(await unsealSession(undefined, secret)).toBeNull();
    expect(await unsealSession("", secret)).toBeNull();
  });

  it("rejects a tampered token", async () => {
    const token = await sealSession(payload, secret);
    const tampered = token.slice(0, -4) + (token.endsWith("AAAA") ? "BBBB" : "AAAA");
    expect(await unsealSession(tampered, secret)).toBeNull();
    expect(await unsealSession("not-a-seal", secret)).toBeNull();
  });

  it("rejects a token sealed with another secret", async () => {
    const token = await sealSession(payload, "another-secret-that-is-also-32-characters!!");
    expect(await unsealSession(token, secret)).toBeNull();
  });

  it("rejects payloads with an unknown role", async () => {
    const token = await sealSession({ ...payload, role: "admin" as never }, secret);
    expect(await unsealSession(token, secret)).toBeNull();
  });
});
