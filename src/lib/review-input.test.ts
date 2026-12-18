import { describe, expect, it } from "vitest";
import { reviewFieldErrors, reviewInputSchema } from "./review-input";

const valid = {
  employeeId: "6f1c2b9e-1d2a-4c3b-9e8f-0a1b2c3d4e5f",
  month: "2026-12",
  scores: { outputQuality: 4, attendance: 3, teamwork: 5 },
  comment: "  Accurate picking all month and helped train the new joiner.  ",
};

describe("reviewInputSchema", () => {
  it("accepts a valid review and trims the comment", () => {
    const result = reviewInputSchema.parse(valid);
    expect(result.comment).toBe("Accurate picking all month and helped train the new joiner.");
    expect(result.month).toBe("2026-12");
  });

  it.each([0, 6, 3.5])("rejects score %s", (bad) => {
    const result = reviewInputSchema.safeParse({
      ...valid,
      scores: { ...valid.scores, teamwork: bad },
    });
    expect(result.success).toBe(false);
  });

  it("rejects a missing score", () => {
    const scores = { outputQuality: 4, attendance: 3 };
    expect(reviewInputSchema.safeParse({ ...valid, scores }).success).toBe(false);
  });

  it("rejects comments that are too short after trimming", () => {
    expect(reviewInputSchema.safeParse({ ...valid, comment: "   Good job.   " }).success).toBe(
      false,
    );
  });

  it("rejects bad months and employee ids", () => {
    expect(reviewInputSchema.safeParse({ ...valid, month: "2026-13" }).success).toBe(false);
    expect(reviewInputSchema.safeParse({ ...valid, month: "2026-12-01" }).success).toBe(false);
    expect(reviewInputSchema.safeParse({ ...valid, employeeId: "ravi" }).success).toBe(false);
  });
});

describe("reviewFieldErrors", () => {
  it("gives one message per missing field for an empty form", () => {
    const parsed = reviewInputSchema.safeParse({ ...valid, scores: {}, comment: "" });
    expect(parsed.success).toBe(false);
    expect(reviewFieldErrors(parsed.error!.issues)).toEqual({
      outputQuality: "Pick a score",
      attendance: "Pick a score",
      teamwork: "Pick a score",
      comment: "Write at least 20 characters",
    });
  });
});

describe("comment placeholders", () => {
  it("rejects a comment that still has a [gap] from a suggestion", () => {
    const comment = "Teamwork was below expectations because [what happened with the team].";
    const parsed = reviewInputSchema.safeParse({ ...valid, comment });
    expect(parsed.success).toBe(false);
    expect(reviewFieldErrors(parsed.error!.issues).comment).toBe(
      "Fill in or remove the [bracketed] part",
    );
  });
});
