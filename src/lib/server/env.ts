import "server-only";
import { z } from "zod";

const schema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  SESSION_SECRET: z.string().min(32, "must be at least 32 characters"),
});

type Env = z.infer<typeof schema>;

let env: Env | undefined;

// Read lazily so `next build` doesn't need secrets.
export function getEnv(): Env {
  if (env) return env;
  const result = schema.safeParse(process.env);
  if (!result.success) {
    const problems = result.error.issues.map((i) => `${i.path.join(".")} (${i.message})`);
    throw new Error(`Bad server env: ${problems.join(", ")}. See .env.example.`);
  }
  env = result.data;
  return env;
}
