/**
 * Checks that the app can reach Supabase and that access rules work as intended.
 *
 *   npm run db:check
 *
 * 1. The required env vars are set (values are never printed).
 * 2. The secret key can read both tables.
 * 3. The publishable key is blocked from both tables (RLS / grants working).
 */
import { createClient } from "@supabase/supabase-js";

const TABLES = ["employees", "reviews"] as const;

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    console.error(`✗ Missing env var ${name}. Add it to .env.local.`);
    process.exit(1);
  }
  return value;
}

const url = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
const secretKey = requireEnv("SUPABASE_SERVICE_ROLE_KEY");
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const options = { auth: { persistSession: false, autoRefreshToken: false } };
const server = createClient(url, secretKey, options);

async function main() {
  let failed = false;

  console.log(`Supabase project: ${new URL(url).host}\n`);
  console.log("Server access (secret key):");
  for (const table of TABLES) {
    const { count, error } = await server.from(table).select("*", { count: "exact", head: true });
    if (error) {
      failed = true;
      console.log(`  ✗ ${table}: ${error.message}`);
    } else {
      console.log(`  ✓ ${table}: reachable, ${count ?? 0} rows`);
    }
  }

  if (publishableKey) {
    const browser = createClient(url, publishableKey, options);
    console.log("\nPublic access (publishable key) — should be blocked:");
    for (const table of TABLES) {
      const { data, error } = await browser.from(table).select("id").limit(1);
      if (error || (data ?? []).length === 0) {
        console.log(`  ✓ ${table}: blocked`);
      } else {
        failed = true;
        console.log(`  ✗ ${table}: publicly readable! Check RLS and grants.`);
      }
    }
  } else {
    console.log("\n(Skipping public-access check: NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY not set.)");
  }

  console.log(failed ? "\n✗ Supabase check failed." : "\n✓ Supabase is connected and locked down.");
  process.exit(failed ? 1 : 0);
}

main().catch((err) => {
  console.error("✗ Unexpected error:", err instanceof Error ? err.message : err);
  process.exit(1);
});
