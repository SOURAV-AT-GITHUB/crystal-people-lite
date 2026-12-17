/**
 * Seeds Supabase with demo data (see seed-data.ts).
 *
 *   npm run seed                 insert or update demo employees and reviews (safe to re-run)
 *   npm run seed -- --reset      delete the demo reviews first, then insert fresh ones
 *   npx tsx scripts/seed.ts --dry-run   print what would be written; no env vars or database needed
 */
import { createClient } from "@supabase/supabase-js";
import { EMPLOYEES, MANAGER, PARTIAL_MONTH, buildReviews, type SeedReview } from "./seed-data";

const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has("--dry-run");
const RESET = args.has("--reset");

/** Reviews look like they were written near the end of their month (mid-month for the current one). */
function createdAt(month: string): string {
  const day = month === PARTIAL_MONTH ? "15" : "28";
  return `${month.slice(0, 8)}${day}T10:00:00+05:30`;
}

function printSummary(reviews: SeedReview[]) {
  const months = [...new Set(reviews.map((r) => r.month))].sort();
  console.log(`Manager: ${MANAGER.name} (${MANAGER.username})`);
  console.log(`Employees: ${EMPLOYEES.length}`);
  console.log(
    `Reviews: ${reviews.length} across ${months.length} months (${months[0]} → ${months.at(-1)})`,
  );
  for (const month of months) {
    console.log(`  ${month}: ${reviews.filter((r) => r.month === month).length} reviews`);
  }
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    console.error(`✗ Missing env var ${name}. Add it to .env.local.`);
    process.exit(1);
  }
  return value;
}

async function main() {
  const reviews = buildReviews();

  if (DRY_RUN) {
    printSummary(reviews);
    console.log("\nSample:");
    for (const r of reviews.filter((r) => r.username === "ravi")) {
      console.log(`  ${r.month} [${r.scores.join("/")}] ${r.comment}`);
    }
    return;
  }

  const supabase = createClient(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("SUPABASE_SERVICE_ROLE_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  // 1. Manager
  const { data: manager, error: managerError } = await supabase
    .from("employees")
    .upsert({ ...MANAGER, is_manager: true, manager_id: null }, { onConflict: "username" })
    .select("id")
    .single();
  if (managerError) throw new Error(`Manager upsert failed: ${managerError.message}`);

  // 2. Employees
  const { data: employees, error: employeesError } = await supabase
    .from("employees")
    .upsert(
      EMPLOYEES.map((e) => ({ ...e, is_manager: false, manager_id: manager.id })),
      { onConflict: "username" },
    )
    .select("id, username");
  if (employeesError) throw new Error(`Employee upsert failed: ${employeesError.message}`);

  const idByUsername = new Map(employees.map((e) => [e.username as string, e.id as string]));

  // 3. Optional reset of the demo employees' reviews
  if (RESET) {
    const { error } = await supabase
      .from("reviews")
      .delete()
      .in("employee_id", [...idByUsername.values()]);
    if (error) throw new Error(`Reset failed: ${error.message}`);
    console.log("Deleted existing reviews for demo employees.");
  }

  // 4. Reviews
  const rows = reviews.map((r) => ({
    employee_id: idByUsername.get(r.username),
    manager_id: manager.id,
    review_month: r.month,
    output_quality: r.scores[0],
    attendance: r.scores[1],
    teamwork: r.scores[2],
    comment: r.comment,
    created_at: createdAt(r.month),
    updated_at: createdAt(r.month),
  }));
  const { error: reviewsError } = await supabase
    .from("reviews")
    .upsert(rows, { onConflict: "employee_id,review_month" });
  if (reviewsError) throw new Error(`Review upsert failed: ${reviewsError.message}`);

  printSummary(reviews);
  console.log("\n✓ Seed complete.");
}

main().catch((err) => {
  console.error("✗", err instanceof Error ? err.message : err);
  process.exit(1);
});
