import { sealData, unsealData } from "iron-session";
import type { Role } from "@/lib/domain";

export const SESSION_COOKIE = "cp_session";
export const SESSION_TTL = 8 * 60 * 60;

export type Session = {
  employeeId: string;
  role: Role;
};

export const HOME_PATH: Record<Role, string> = {
  manager: "/manager",
  employee: "/employee",
};

export function sealSession(session: Session, secret: string) {
  return sealData(session, { password: secret, ttl: SESSION_TTL });
}

// Returns null for anything we can't trust: missing, expired, tampered or wrong shape.
export async function unsealSession(token: string | undefined, secret: string) {
  if (!token) return null;
  try {
    const data = await unsealData<Partial<Session>>(token, { password: secret, ttl: SESSION_TTL });
    if (!data?.employeeId) return null;
    if (data.role !== "manager" && data.role !== "employee") return null;
    return { employeeId: data.employeeId, role: data.role } as Session;
  } catch {
    return null;
  }
}
