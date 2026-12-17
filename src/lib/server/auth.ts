import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import {
  HOME_PATH,
  SESSION_COOKIE,
  SESSION_TTL,
  sealSession,
  unsealSession,
  type Session,
} from "@/lib/auth/session-token";
import type { Employee, Role, Viewer } from "@/lib/domain";
import { findEmployeeByUsername } from "./dal/employees";
import { getEnv } from "./env";

// Hardcoded logins, as the brief allows. Everyone shares one demo password.
export const DEMO_PASSWORD = "demo123";

function samePassword(a: string, b: string) {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
}

export async function checkLogin(username: string, password: string): Promise<Employee | null> {
  const employee = await findEmployeeByUsername(username);
  if (!employee || !samePassword(password, DEMO_PASSWORD)) return null;
  return employee;
}

export async function startSession(employee: Employee) {
  const session: Session = {
    employeeId: employee.id,
    role: employee.isManager ? "manager" : "employee",
  };
  const token = await sealSession(session, getEnv().SESSION_SECRET);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL - 60,
  });
  return session;
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export const getSession = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return unsealSession(token, getEnv().SESSION_SECRET);
});

// For pages and actions: sends you to /login if there's no session, or to your own
// home page if you're the wrong role for this page.
export async function requireViewer(role?: Role): Promise<Viewer> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (role && session.role !== role) redirect(HOME_PATH[session.role]);
  return session;
}
