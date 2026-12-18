import { describe, expect, it } from "vitest";
import { readStoredSteps, toStoredSteps, verifyGrowthSteps } from "./growth";

const comment =
  "Late four times again this month. Putaway accuracy slipped slightly. We need to talk about what is causing the late starts.";

describe("verifyGrowthSteps", () => {
  it("keeps steps backed by the comment and drops invented ones", () => {
    const result = verifyGrowthSteps(
      {
        steps: [
          {
            dimension: "attendance",
            action: "Set two alarms before early shifts.",
            evidence: "Late four times",
          },
          {
            dimension: "outputQuality",
            action: "Re-scan each pallet label.",
            evidence: "Putaway accuracy slipped",
          },
          {
            dimension: "teamwork",
            action: "Join the safety committee.",
            evidence: "great at mentoring",
          },
        ],
        questions: ["What would on time look like for you?", "q2", "q3"],
      },
      comment,
    );
    expect(result.steps.map((s) => s.dimension)).toEqual(["attendance", "outputQuality"]);
    expect(result.questions).toHaveLength(2);
  });
});

describe("readStoredSteps", () => {
  it("reads back what was stored and rejects junk", () => {
    const steps = { steps: [], questions: ["Ask about targets"] };
    expect(readStoredSteps(toStoredSteps(steps))).toEqual(steps);
    expect(readStoredSteps(null)).toBeNull();
    expect(readStoredSteps({ steps: "nope" })).toBeNull();
  });

  it("ignores steps cached under an older prompt", () => {
    expect(readStoredSteps({ steps: [], questions: ["Ask about targets"] })).toBeNull();
    expect(readStoredSteps({ steps: [], questions: [], v: 1 })).toBeNull();
  });
});
