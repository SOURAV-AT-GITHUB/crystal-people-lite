import { describe, expect, it } from "vitest";
import type { Review } from "./domain";
import { summarize } from "./stats";

function review(month: string, outputQuality: number, attendance: number, teamwork: number) {
  return {
    id: month,
    employeeId: "e1",
    managerId: "m1",
    month,
    scores: { outputQuality, attendance, teamwork },
    comment: "",
    aiCheckStatus: null,
    createdAt: "",
    updatedAt: "",
  } as Review;
}

// Newest first, like Arjun's seed history.
const history = [
  review("2026-11", 3, 2, 3),
  review("2026-10", 3, 2, 3),
  review("2026-09", 4, 3, 4),
  review("2026-08", 4, 4, 4),
];

describe("summarize", () => {
  it("returns null with no reviews", () => {
    expect(summarize([])).toBeNull();
  });

  it("finds latest average, change and strongest/weakest areas", () => {
    const s = summarize(history)!;
    expect(s.latestAverage).toBe(2.7);
    expect(s.change).toBe(0);
    expect(s.strongest.key).toBe("outputQuality");
    expect(s.weakest.key).toBe("attendance");
    expect(s.weakest.average).toBe(2.3);
  });

  it("measures each area's change across the window", () => {
    const s = summarize(history)!;
    expect(s.areas.find((a) => a.key === "attendance")!.change).toBe(-1);
    expect(summarize(history, 4)!.areas.find((a) => a.key === "attendance")!.change).toBe(-2);
  });

  it("has no change with a single review", () => {
    const s = summarize(history.slice(0, 1))!;
    expect(s.change).toBeNull();
    expect(s.areas.every((a) => a.change === 0)).toBe(true);
  });
});
