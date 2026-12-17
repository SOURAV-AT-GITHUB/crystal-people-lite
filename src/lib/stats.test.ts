import { describe, expect, it } from "vitest";
import type { Review } from "./domain";
import { findAsks, needsAttention, summarize } from "./stats";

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

describe("needsAttention", () => {
  it("flags low scores, big drops and a falling average", () => {
    const flagged = needsAttention([review("2026-10", 3, 2, 3), review("2026-09", 4, 3, 4)]);
    expect(flagged?.reasons).toEqual(["Attendance at 2", "Average down 1"]);
  });

  it("flags a 2-point drop even when the score is still okay", () => {
    expect(
      needsAttention([review("2026-10", 3, 4, 4), review("2026-09", 5, 4, 4)])?.reasons,
    ).toEqual(["Output Quality down 2"]);
  });

  it("leaves steady people alone", () => {
    expect(needsAttention([review("2026-10", 4, 4, 4), review("2026-09", 4, 5, 4)])).toBeNull();
    expect(needsAttention([])).toBeNull();
  });
});

describe("findAsks", () => {
  it("pulls out explicit requests", () => {
    const comment =
      "Accurate work and reliable attendance. For next month: help train the new joiner on the cold-room SOP. Good effort overall.";
    expect(findAsks(comment)).toEqual(["Help train the new joiner on the cold-room SOP."]);
  });

  it("finds 'needs to' phrasing and ignores plain praise", () => {
    expect(findAsks("He needs to raise issues with the supervisor. Great month!")).toEqual([
      "He needs to raise issues with the supervisor.",
    ]);
    expect(findAsks("Good work.")).toEqual([]);
  });
});
