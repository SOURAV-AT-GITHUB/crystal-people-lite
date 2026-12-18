import { describe, expect, it } from "vitest";
import {
  checkWithAi,
  cleanAddition,
  checkWithRules,
  needsExplanation,
  quoteIsIn,
  similarity,
  type AiAnswer,
  type PastReview,
} from "./coach";

const history: PastReview[] = [
  {
    month: "2026-11",
    scores: { outputQuality: 4, attendance: 4, teamwork: 3 },
    comment:
      "Output stayed accurate and attendance was back to normal. There was friction with the dispatch team over loading order on two days.",
  },
];

describe("needsExplanation", () => {
  it("flags very low, very high and big jumps", () => {
    expect(
      needsExplanation(
        { outputQuality: 5, attendance: 2, teamwork: 3 },
        { outputQuality: 5, attendance: 3, teamwork: 3 },
      ),
    ).toEqual(["outputQuality", "attendance"]);
    expect(
      needsExplanation(
        { outputQuality: 4, attendance: 4, teamwork: 3 },
        { outputQuality: 2, attendance: 4, teamwork: 3 },
      ),
    ).toEqual(["outputQuality"]);
  });
});

describe("quoteIsIn", () => {
  it("matches ignoring case, spacing and curly quotes", () => {
    expect(quoteIsIn("He’s a  GREAT team player.", "he's a great team player")).toBe(true);
    expect(quoteIsIn("He is careful.", "always on time")).toBe(false);
    expect(quoteIsIn("Anything", "")).toBe(false);
  });
});

describe("similarity", () => {
  it("is high for a pasted comment and low for a different one", () => {
    const a = "Vikram did his deliveries on time and his reefer logs were complete.";
    expect(similarity(a, a)).toBe(1);
    expect(similarity(a, a.replace("Vikram", "He"))).toBeGreaterThan(0.8);
    expect(similarity(a, "Late five times and one absence without notice.")).toBeLessThan(0.2);
  });
});

describe("checkWithRules", () => {
  it("flags short comments and unexplained extreme scores", () => {
    const result = checkWithRules(
      { outputQuality: 4, attendance: 3, teamwork: 2 },
      "Ravi is a great team player and always helps everyone.",
      history,
    );
    expect(result.source).toBe("rules");
    const types = result.issues.map((i) => i.type);
    expect(types).toContain("too_short");
    // "team" is mentioned, so the rules can't tell teamwork is unexplained; the AI can.
    expect(types).not.toContain("unexplained_score");
  });

  it("spots a copy-pasted comment", () => {
    const result = checkWithRules(history[0].scores, history[0].comment, history);
    expect(result.issues.map((i) => i.type)).toEqual(["copy_paste"]);
    expect(result.issues[0].message).toContain("November 2026");
  });
});

describe("checkWithAi", () => {
  const comment = "Ravi is a great team player and always helps everyone. Good month overall.";
  const scores = { outputQuality: 4, attendance: 3, teamwork: 2 };

  it("turns a quoted contradiction into a mismatch and keeps verified wording issues", () => {
    const answer: AiAnswer = {
      dimensions: [
        { dimension: "teamwork", stance: "contradicts", quote: "a great team player" },
        { dimension: "outputQuality", stance: "not_mentioned", quote: "" },
        { dimension: "attendance", stance: "not_mentioned", quote: "" },
      ],
      issues: [{ type: "vague", quote: "Good month overall", suggestion: "Say what went well." }],
    };
    const result = checkWithAi(answer, scores, comment, history);
    expect(result.dimensions.find((d) => d.dimension === "teamwork")?.stance).toBe("contradicts");
    const types = result.issues.map((i) => i.type);
    expect(types).toContain("mismatch");
    expect(types).toContain("vague");
    // Teamwork is already a mismatch and attendance only moved by 1, so nothing is "unexplained".
    expect(types).not.toContain("unexplained_score");
  });

  it("flags a big score drop the comment never mentions", () => {
    const answer: AiAnswer = {
      dimensions: [
        { dimension: "outputQuality", stance: "supports", quote: "great team player" },
        { dimension: "teamwork", stance: "supports", quote: "always helps everyone" },
      ],
      issues: [],
    };
    const result = checkWithAi(
      answer,
      { outputQuality: 4, attendance: 2, teamwork: 4 },
      comment,
      history,
    );
    const unexplained = result.issues.filter((i) => i.type === "unexplained_score");
    expect(unexplained).toHaveLength(1);
    expect(unexplained[0].message).toBe(
      "Attendance is 2 (-2 from last month) but the comment doesn't say why.",
    );
  });

  it("drops claims whose quote isn't in the comment", () => {
    const answer: AiAnswer = {
      dimensions: [{ dimension: "teamwork", stance: "contradicts", quote: "argues with dispatch" }],
      issues: [{ type: "personality", quote: "lazy", suggestion: "" }],
    };
    const result = checkWithAi(answer, scores, comment, history);
    expect(result.issues.find((i) => i.type === "mismatch")).toBeUndefined();
    expect(result.issues.find((i) => i.type === "personality")).toBeUndefined();
    expect(result.dimensions.find((d) => d.dimension === "teamwork")?.stance).toBe("not_mentioned");
  });

  it("does not repeat a mismatch phrase as a vague issue", () => {
    const answer: AiAnswer = {
      dimensions: [{ dimension: "teamwork", stance: "contradicts", quote: "a great team player" }],
      issues: [{ type: "vague", quote: "Ravi is a great team player", suggestion: "" }],
    };
    const types = checkWithAi(answer, scores, comment, history).issues.map((i) => i.type);
    expect(types).toContain("mismatch");
    expect(types).not.toContain("vague");
  });

  it("does not count a vague phrase as evidence for a score", () => {
    const answer: AiAnswer = {
      dimensions: [{ dimension: "outputQuality", stance: "supports", quote: "Good month" }],
      issues: [{ type: "vague", quote: "Good month overall", suggestion: "" }],
    };
    const result = checkWithAi(answer, scores, comment, history);
    const output = result.dimensions.find((d) => d.dimension === "outputQuality");
    expect(output?.stance).toBe("not_mentioned");
    expect(result.issues.map((i) => i.type)).toContain("vague");
  });

  it("returns no issues for a specific comment that fits the scores", () => {
    const good =
      "Picking accuracy was high with no errors at audit. Two late starts in week two, otherwise on time. Trained the new joiner on the cold-room SOP and shared handover notes every shift.";
    const answer: AiAnswer = {
      dimensions: [
        { dimension: "outputQuality", stance: "supports", quote: "no errors at audit" },
        { dimension: "attendance", stance: "supports", quote: "Two late starts in week two" },
        { dimension: "teamwork", stance: "supports", quote: "Trained the new joiner" },
      ],
      issues: [],
    };
    const result = checkWithAi(
      answer,
      { outputQuality: 4, attendance: 3, teamwork: 4 },
      good,
      history,
    );
    expect(result.issues).toEqual([]);
  });
});

describe("suggestions", () => {
  const comment = "Ravi is a great team player and always helps everyone. Good month overall.";
  const scores = { outputQuality: 4, attendance: 3, teamwork: 2 };
  const contradiction = (fitsScore: number, addSentence: string): AiAnswer => ({
    dimensions: [
      {
        dimension: "teamwork",
        stance: "contradicts",
        quote: "a great team player",
        fitsScore,
        addSentence,
      },
    ],
    issues: [],
  });
  const mismatchOf = (answer: AiAnswer) =>
    checkWithAi(answer, scores, comment, history).issues.find((i) => i.type === "mismatch")!;

  it("offers the score the comment points to and a sentence frame", () => {
    const issue = mismatchOf(
      contradiction(4, "Teamwork was below expectations because [what happened with the team]."),
    );
    expect(issue.suggestedScore).toBe(4);
    expect(issue.message).toContain("reads more like a 4");
    expect(issue.addition).toBe(
      "Teamwork was below expectations because [what happened with the team].",
    );
  });

  it("drops a suggested score that is the same as the current one or out of range", () => {
    expect(mismatchOf(contradiction(2, "")).suggestedScore).toBeUndefined();
    expect(mismatchOf(contradiction(7, "")).suggestedScore).toBeUndefined();
    expect(mismatchOf(contradiction(0, "")).message).not.toContain("reads more like");
  });

  it("drops a sentence that states facts instead of leaving [gaps]", () => {
    const issue = mismatchOf(contradiction(4, "Ravi argued with dispatch twice in March."));
    expect(issue.addition).toBeUndefined();
  });

  it("attaches a sentence frame to an unexplained score", () => {
    const answer: AiAnswer = {
      dimensions: [
        {
          dimension: "attendance",
          stance: "not_mentioned",
          quote: "",
          addSentence: "Attendance dropped because of [number] late starts.",
        },
      ],
      issues: [],
    };
    const result = checkWithAi(
      answer,
      { outputQuality: 4, attendance: 2, teamwork: 4 },
      comment,
      history,
    );
    const unexplained = result.issues.find((i) => i.type === "unexplained_score");
    expect(unexplained?.addition).toBe("Attendance dropped because of [number] late starts.");
  });

  it("cleanAddition needs a [placeholder]", () => {
    expect(cleanAddition("  Output slipped at [which audit].  ")).toBe(
      "Output slipped at [which audit].",
    );
    expect(cleanAddition("Output slipped at the March audit.")).toBe("");
    expect(cleanAddition("")).toBe("");
  });
});

describe("follow-ups on last month's requests", () => {
  const withAsks: PastReview[] = [
    {
      month: "2026-11",
      scores: { outputQuality: 4, attendance: 4, teamwork: 2 },
      comment:
        "Output stayed accurate. He needs to raise issues with the supervisor instead of arguing on the floor. For next month: agree the loading sequence with dispatch at the start of each shift.",
    },
  ];
  const comment =
    "Agreed the loading sequence with dispatch every morning and loading went smoothly. Picking accuracy was high.";
  const scores = { outputQuality: 4, attendance: 4, teamwork: 4 };
  const run = (followUps: AiAnswer["followUps"]) =>
    checkWithAi({ dimensions: [], issues: [], followUps }, scores, comment, withAsks);

  it("keeps a verified follow-up and flags a request the comment skips", () => {
    const result = run([
      { ask: 1, addressed: false, quote: "" },
      { ask: 2, addressed: true, quote: "Agreed the loading sequence with dispatch" },
    ]);
    expect(result.followUps).toEqual([
      {
        ask: "He needs to raise issues with the supervisor instead of arguing on the floor.",
        month: "2026-11",
        addressed: false,
        quote: "",
      },
      {
        ask: "Agree the loading sequence with dispatch at the start of each shift.",
        month: "2026-11",
        addressed: true,
        quote: "Agreed the loading sequence with dispatch",
      },
    ]);
    const flagged = result.issues.filter((i) => i.type === "follow_up");
    expect(flagged).toHaveLength(1);
    expect(flagged[0].message).toContain("In November 2026 you asked");
  });

  it("drops an 'addressed' claim with a made-up quote, unknown numbers and duplicates", () => {
    const result = run([
      { ask: 2, addressed: true, quote: "sequence agreed on day one" },
      { ask: 9, addressed: false, quote: "" },
      { ask: 1, addressed: false, quote: "" },
      { ask: 1, addressed: false, quote: "" },
    ]);
    expect(result.followUps.map((f) => f.ask)).toEqual([
      "He needs to raise issues with the supervisor instead of arguing on the floor.",
    ]);
    expect(result.issues.filter((i) => i.type === "follow_up")).toHaveLength(1);
  });

  it("does nothing without a previous review", () => {
    const result = checkWithAi(
      { dimensions: [], issues: [], followUps: [{ ask: 1, addressed: false, quote: "" }] },
      scores,
      comment,
      [],
    );
    expect(result.followUps).toEqual([]);
  });
});

describe("character labels next to a low score", () => {
  const comment = "He is lazy and has a bad attitude with the dispatch team. Output was fine.";
  const answer: AiAnswer = {
    dimensions: [
      {
        dimension: "teamwork",
        stance: "contradicts",
        quote: "lazy and has a bad attitude",
        fitsScore: 5,
      },
    ],
    issues: [{ type: "personality", quote: "lazy", suggestion: "" }],
  };

  it("reports a personality issue, not a mismatch, when the score is low", () => {
    const result = checkWithAi(
      answer,
      { outputQuality: 3, attendance: 3, teamwork: 2 },
      comment,
      history,
    );
    const types = result.issues.map((i) => i.type);
    expect(types).toContain("personality");
    expect(types).not.toContain("mismatch");
  });

  it("keeps the mismatch when the same words sit next to a high score", () => {
    const result = checkWithAi(
      answer,
      { outputQuality: 3, attendance: 3, teamwork: 5 },
      comment,
      history,
    );
    expect(result.issues.map((i) => i.type)).toContain("mismatch");
  });
});
