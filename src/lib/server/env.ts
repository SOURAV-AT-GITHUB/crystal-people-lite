import "server-only";
import { z } from "zod";

/**
 * Server settings, read and validated on first use (not at import time) so `next build` works
 * without secrets. Only the server/ folder should read process.env.
 */
const serverEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | undefined;

export function getServerEnv(): ServerEnv {
  if (cached) return cached;
  const result = serverEnvSchema.safeParse(process.env);
  if (!result.success) {
    const missing = result.error.issues.map((i) => i.path.join(".")).join(", ");
    throw new Error(`Missing or invalid server env vars: ${missing}. See .env.example.`);
  }
  cached = result.data;
  return cached;
}
