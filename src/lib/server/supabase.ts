import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { getEnv } from "./env";

// Uses the secret key, so it skips RLS. Only the dal/ functions should call this.
let client: SupabaseClient<Database> | undefined;

export function getSupabase() {
  if (!client) {
    const env = getEnv();
    client = createClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}
