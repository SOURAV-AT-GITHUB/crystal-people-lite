/**
 * Runs the Review Coach and Growth Steps against real AI on a few known cases.
 *
 *   npm run ai:eval
 *
 * Read-only: nothing is saved (Growth Steps are only cached when the employee views them).
 */
import type { IssueType } from "@/lib/coach";
import type { Scores, Viewer } from "@/lib/domain";
import { addMonths, currentMonthKey } from "@/lib/month";
import { checkReview } from "@/lib/server/coach";
import { checkConsistency, compareReviews } from "@/lib/server/consistency";
import { findEmployeeByUsername } from "@/lib/server/dal/employees";
import { listReviewsForEmployee } from "@/lib/server/dal/reviews";
import { getGrowthSteps } from "@/lib/server/growth";

type Case = {
  name: string;
  scores: Scores;
  comment: string;
  expect: IssueType[];
  avoid?: IssueType[];
  /** The issue of this type should come with a suggested score and/or a sentence frame. */
  suggest?: { type: IssueType; score?: boolean; sentence?: boolean };
  /** Words from one of last month's requests that this comment should count as followed up. */
  followedUp?: string;
};

const CASES: Case[] = [
  {
    name: "Praise next to a low Teamwork score",
    scores: { outputQuality: 4, attendance: 4, teamwork: 2 },
    comment:
      "Ravi is a great team player and always helps everyone. Temperature logs were accurate and he was on time for every shift.",
    expect: ["mismatch"],
    suggest: { type: "mismatch", score: true, sentence: true },
  },
  {
    name: "Attendance drop never mentioned",
    scores: { outputQuality: 4, attendance: 2, teamwork: 4 },
    comment:
      "Temperature logs were accurate all month and he trained Aditya on the cold-room SOP, which the night shift appreciated.",
    expect: ["unexplained_score", "follow_up"],
    suggest: { type: "unexplained_score", sentence: true },
  },
  {
    name: "Vague comment",
    scores: { outputQuality: 4, attendance: 4, teamwork: 4 },
    comment: "Good month, keep it up. Needs to be more proactive.",
    expect: ["vague", "too_short"],
  },
  {
    name: "Personality, not behaviour",
    scores: { outputQuality: 3, attendance: 3, teamwork: 2 },
    comment:
      "He is lazy and has a bad attitude with the dispatch team. Output was fine and attendance was okay with two late starts.",
    expect: ["personality"],
  },
  {
    name: "Specific comment that fits the scores",
    scores: { outputQuality: 4, attendance: 3, teamwork: 4 },
    comment:
      "Picking accuracy was high with no errors at the audit. Two late starts in week two during the bus strike, otherwise on time. Agreed the loading sequence with dispatch at the start of each shift as asked, and the friction has stopped.",
    expect: [],
    avoid: ["mismatch", "vague", "personality", "unexplained_score"],
    followedUp: "loading sequence",
  },
];

// Two Teamwork 3s for opposite behaviour, and a 4/4/4 whose comment is only about output.
const PLANTED = [
  {
    ref: "E1",
    employeeId: "p1",
    name: "Person A",
    role: "Forklift operator",
    scores: { outputQuality: 3, attendance: 4, teamwork: 3 },
    comment:
      "Putaway accuracy was average. Argued with the dispatch lead on the floor twice and refused to help unload a late truck.",
  },
  {
    ref: "E2",
    employeeId: "p2",
    name: "Person B",
    role: "Cold room associate",
    scores: { outputQuality: 4, attendance: 4, teamwork: 3 },
    comment:
      "Temperature logs were accurate. Trained two new joiners on the cold-room SOP and covered a night shift for a sick colleague.",
  },
  {
    ref: "E3",
    employeeId: "p3",
    name: "Person C",
    role: "Dispatch coordinator",
    scores: { outputQuality: 4, attendance: 4, teamwork: 4 },
    comment: "Dispatch paperwork was complete and accurate for every truck this month.",
  },
  {
    ref: "E4",
    employeeId: "p4",
    name: "Person D",
    role: "Reefer driver",
    scores: { outputQuality: 4, attendance: 3, teamwork: 4 },
    comment:
      "Deliveries were on schedule with no temperature breaches. Two late starts in week three. Helped the new driver plan routes.",
  },
];

async function main() {
  const anita = await findEmployeeByUsername("anita");
  const ravi = await findEmployeeByUsername("ravi");
  if (!anita || !ravi) throw new Error("Seed data missing. Run npm run seed first.");
  const manager: Viewer = { employeeId: anita.id, role: "manager" };
  const month = currentMonthKey();

  let failures = 0;
  console.log("Review Coach\n");
  for (const c of CASES) {
    const started = Date.now();
    const result = await checkReview(manager, {
      employeeId: ravi.id,
      month,
      scores: c.scores,
      comment: c.comment,
    });
    const types = result.issues.map((i) => i.type);
    const missing: string[] = c.expect.filter((t) => !types.includes(t));
    const unwanted = (c.avoid ?? []).filter((t) => types.includes(t));
    if (c.followedUp) {
      const f = result.followUps.find((x) => x.ask.toLowerCase().includes(c.followedUp!));
      if (!f?.addressed) missing.push(`follow-up on "${c.followedUp}"`);
    }
    if (c.suggest) {
      const issue = result.issues.find((i) => i.type === c.suggest!.type);
      if (c.suggest.score && !issue?.suggestedScore)
        missing.push(`${c.suggest.type} score suggestion`);
      if (c.suggest.sentence && !issue?.addition) missing.push(`${c.suggest.type} sentence`);
    }
    const ok = missing.length === 0 && unwanted.length === 0 && result.source === "ai";
    if (!ok) failures++;

    console.log(`${ok ? "✓" : "✗"} ${c.name} (${result.source}, ${Date.now() - started} ms)`);
    for (const f of result.followUps)
      console.log(
        `    follow-up ${f.addressed ? "✓" : "✗"} ${f.ask}${f.quote ? ` — "${f.quote}"` : ""}`,
      );
    for (const d of result.dimensions)
      console.log(`    ${d.dimension}: ${d.stance}${d.quote ? ` — "${d.quote}"` : ""}`);
    for (const i of result.issues) {
      console.log(`    [${i.type}] ${i.message}`);
      if (i.suggestedScore) console.log(`        → suggested score: ${i.suggestedScore}`);
      if (i.addition) console.log(`        → add: ${i.addition}`);
    }
    if (missing.length) console.log(`    missing: ${missing.join(", ")}`);
    if (unwanted.length) console.log(`    unexpected: ${unwanted.join(", ")}`);
    console.log();
  }

  console.log("Growth Steps (latest review)\n");
  for (const username of ["sneha", "arjun", "ravi"]) {
    const person = await findEmployeeByUsername(username);
    if (!person) continue;
    // November: the demo data's known comments, whatever has been saved since.
    const latest = (await listReviewsForEmployee(manager, person.id)).find(
      (r) => r.month === addMonths(month, -1),
    );
    if (!latest) continue;
    const steps = await getGrowthSteps(manager, latest.id, { fresh: true });
    console.log(`${person.name}, ${latest.month}: "${latest.comment}"`);
    if (!steps) {
      failures++;
      console.log("    ✗ AI unavailable\n");
      continue;
    }
    for (const s of steps.steps)
      console.log(`    • [${s.dimension}] ${s.action}  (from "${s.evidence}")`);
    for (const q of steps.questions) console.log(`    ? ${q}`);
    // Sneha's comment is only vague phrases: expect questions, not invented steps.
    if (username === "sneha" && (steps.steps.length > 0 || steps.questions.length === 0)) {
      failures++;
      console.log("    ✗ expected questions only for a vague comment");
    }
    console.log();
  }

  const lastMonth = addMonths(month, -1);

  // A planted case first, so the check is tested even if the real month happens to be consistent.
  console.log("Consistency check (planted case)\n");
  const planted = await compareReviews(PLANTED, lastMonth);
  const kinds = planted.status === "ok" ? planted.findings.map((f) => f.kind) : [];
  const plantedOk = kinds.includes("same_score_different_evidence");
  if (!plantedOk) failures++;
  console.log(
    `    ${plantedOk ? "✓" : "✗"} ${planted.status}: ${kinds.join(", ") || "no findings"}`,
  );
  if (planted.status === "ok") {
    for (const f of planted.findings) {
      console.log(`    • [${f.kind}] ${f.dimension}: ${f.note}`);
      for (const p of f.people) console.log(`        ${p.name} (${p.score}): "${p.quote}"`);
    }
  }
  console.log();

  console.log(`Consistency check (${lastMonth})\n`);
  const started = Date.now();
  const consistency = await checkConsistency(manager, lastMonth);
  if (consistency.status !== "ok") {
    failures++;
    console.log(`    ✗ ${consistency.status}\n`);
  } else {
    console.log(
      `    compared ${consistency.compared} reviews, ${consistency.findings.length} finding(s), ${Date.now() - started} ms`,
    );
    for (const f of consistency.findings) {
      console.log(`    • [${f.kind}] ${f.dimension}: ${f.note}`);
      for (const p of f.people) console.log(`        ${p.name} (${p.score}): "${p.quote}"`);
    }
    console.log();
  }

  console.log(failures ? `✗ ${failures} problem(s).` : "✓ All cases behaved as expected.");
  process.exit(failures ? 1 : 0);
}

main().catch((err) => {
  console.error("✗", err instanceof Error ? err.message : err);
  process.exit(1);
});
