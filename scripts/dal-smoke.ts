/**
 * Read-only smoke test of the data layer against the real database (expects the seed data).
 *
 *   npm run dal:smoke
 *
 * Nothing is written: the saveReview calls here are all expected to be rejected before reaching
 * the database.
 */
import type { Viewer } from "@/lib/domain";
import { findEmployeeByUsername, getEmployee, listTeam } from "@/lib/server/dal/employees";
import { DataAccessError } from "@/lib/server/dal/errors";
import {
  getReview,
  listRecentReviews,
  listReviewsForEmployee,
  listTeamReviewsForMonth,
  saveReview,
} from "@/lib/server/dal/reviews";

let failures = 0;

function check(label: string, ok: boolean, detail = "") {
  if (!ok) failures++;
  console.log(`${ok ? "✓" : "✗"} ${label}${detail ? ` (${detail})` : ""}`);
}

async function expectError(label: string, code: string, fn: () => Promise<unknown>) {
  try {
    await fn();
    check(label, false, "no error thrown");
  } catch (err) {
    const got = err instanceof DataAccessError ? err.code : String(err);
    check(label, got === code, `got ${got}`);
  }
}

async function main() {
  const anita = await findEmployeeByUsername("anita");
  const ravi = await findEmployeeByUsername("Ravi ");
  const priya = await findEmployeeByUsername("priya");
  if (!anita || !ravi || !priya) throw new Error("Seed data missing. Run npm run seed first.");

  const manager: Viewer = { employeeId: anita.id, role: "manager" };
  const employee: Viewer = { employeeId: ravi.id, role: "employee" };

  console.log("Reads");
  check("username lookup is case/space-insensitive", ravi.username === "ravi");
  const team = await listTeam(manager);
  check("manager sees 20 team members", team.length === 20, `${team.length}`);
  check("team is sorted by name", team[0].name <= team[1].name);
  check("employee can load own profile", (await getEmployee(employee, ravi.id)).name === ravi.name);
  check("manager can load a report", (await getEmployee(manager, priya.id)).id === priya.id);

  const nov = await listTeamReviewsForMonth(manager, "2026-11");
  const dec = await listTeamReviewsForMonth(manager, "2026-12");
  check("Nov 2026: 20 team reviews", nov.length === 20, `${nov.length}`);
  check("Dec 2026: 4 team reviews", dec.length === 4, `${dec.length}`);

  const history = await listReviewsForEmployee(employee, ravi.id);
  check("Ravi has 6 reviews", history.length === 6, `${history.length}`);
  check("history is newest first", history[0].month === "2026-11", history[0]?.month);

  const oct = await getReview(employee, ravi.id, "2026-10");
  check("Ravi Oct review has teamwork 2", oct?.scores.teamwork === 2);
  check("missing month returns null", (await getReview(employee, ravi.id, "2026-01")) === null);

  const recent = await listRecentReviews(manager, ravi.id, "2026-12");
  check(
    "3 most recent reviews before Dec",
    recent.map((r) => r.month).join(",") === "2026-11,2026-10,2026-09",
    recent.map((r) => r.month).join(","),
  );

  console.log("\nAccess rules");
  await expectError("employee can't read a colleague's reviews", "forbidden", () =>
    listReviewsForEmployee(employee, priya.id),
  );
  await expectError("employee can't load a colleague", "forbidden", () =>
    getEmployee(employee, priya.id),
  );
  await expectError("employee has no team view", "forbidden", () => listTeam(employee));
  await expectError("employee has no team month view", "forbidden", () =>
    listTeamReviewsForMonth(employee, "2026-11"),
  );

  const validInput = {
    employeeId: ravi.id,
    month: "2099-01",
    scores: { outputQuality: 4, attendance: 4, teamwork: 4 },
    comment: "This review should never be saved by the smoke test.",
  };
  await expectError("employee can't write reviews", "forbidden", () =>
    saveReview(employee, { ...validInput, month: "2026-11" }),
  );
  await expectError("manager can't review own record", "forbidden", () =>
    saveReview(manager, { ...validInput, employeeId: anita.id, month: "2026-11" }),
  );
  await expectError("future month is rejected", "invalid", () => saveReview(manager, validInput));
  await expectError("score out of range is rejected", "invalid", () =>
    saveReview(manager, { ...validInput, scores: { ...validInput.scores, teamwork: 7 } }),
  );

  console.log(failures ? `\n✗ ${failures} check(s) failed.` : "\n✓ Data layer OK.");
  process.exit(failures ? 1 : 0);
}

main().catch((err) => {
  console.error("✗", err instanceof Error ? err.message : err);
  process.exit(1);
});
