import { describe, expect, it } from "vitest";
import { verifyFindings, type AiFinding, type TeamReview } from "./consistency";

const team: TeamReview[] = [
  {
    ref: "E1",
    employeeId: "a",
    name: "Arjun Mehta",
    scores: { outputQuality: 3, attendance: 2, teamwork: 3 },
    comment: "Putaway accuracy slipped. Argued with dispatch twice over loading order.",
  },
  {
    ref: "E2",
    employeeId: "b",
    name: "Meera Nair",
    scores: { outputQuality: 4, attendance: 4, teamwork: 3 },
    comment:
      "Trained two new joiners on the cold-room SOP and covered a night shift for a colleague.",
  },
  {
    ref: "E3",
    employeeId: "c",
    name: "Kavya Rao",
    scores: { outputQuality: 4, attendance: 4, teamwork: 4 },
    comment: "Temperature logs were complete and accurate every shift.",
  },
];

const sameScore: AiFinding = {
  kind: "same_score_different_evidence",
  dimension: "teamwork",
  people: [
    { ref: "E1", quote: "Argued with dispatch twice" },
    { ref: "E2", quote: "Trained two new joiners" },
  ],
  note: "Both got Teamwork 3, but one comment describes conflict and the other describes helping.",
};

describe("verifyFindings", () => {
  it("keeps a case whose scores and quotes check out, with names and scores", () => {
    const [finding] = verifyFindings([sameScore], team);
    expect(finding.people).toEqual([
      { employeeId: "a", name: "Arjun Mehta", score: 3, quote: "Argued with dispatch twice" },
      { employeeId: "b", name: "Meera Nair", score: 3, quote: "Trained two new joiners" },
    ]);
  });

  it("puts names back in place of refs in the note", () => {
    const [finding] = verifyFindings([{ ...sameScore, note: "E1 and e2 both got 3." }], team);
    expect(finding.note).toBe("Arjun Mehta and Meera Nair both got 3.");
  });

  it("drops a case whose scores don't match what it claims", () => {
    expect(verifyFindings([{ ...sameScore, dimension: "attendance" }], team)).toEqual([]);
    expect(verifyFindings([{ ...sameScore, kind: "different_score_same_evidence" }], team)).toEqual(
      [],
    );
  });

  it("drops made-up quotes, unknown refs, repeated people and duplicates", () => {
    const fakeQuote = {
      ...sameScore,
      people: [sameScore.people[0], { ref: "E2", quote: "great" }],
    };
    const unknown = { ...sameScore, people: [sameScore.people[0], { ref: "E9", quote: "x" }] };
    const repeated = { ...sameScore, people: [sameScore.people[0], sameScore.people[0]] };
    expect(verifyFindings([fakeQuote, unknown, repeated], team)).toEqual([]);
    expect(verifyFindings([sameScore, sameScore], team)).toHaveLength(1);
  });

  it("accepts a halo case only when all three scores are equal", () => {
    const halo: AiFinding = {
      kind: "halo",
      dimension: "outputQuality",
      people: [{ ref: "E3", quote: "Temperature logs were complete" }],
      note: "4 in every area, but the comment only covers output quality.",
    };
    expect(verifyFindings([halo], team)).toHaveLength(1);
    expect(
      verifyFindings(
        [{ ...halo, people: [{ ref: "E2", quote: "Trained two new joiners" }] }],
        team,
      ),
    ).toEqual([]);
  });
});
