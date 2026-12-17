"use server";

import { redirect } from "next/navigation";
import { HOME_PATH } from "@/lib/auth/session-token";
import { checkLogin, endSession, startSession } from "@/lib/server/auth";

export type LoginState = { error?: string; username?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!username || !password) {
    return { error: "Enter your username and password.", username };
  }

  const employee = await checkLogin(username, password);
  if (!employee) {
    return { error: "Wrong username or password.", username };
  }

  const session = await startSession(employee);
  redirect(HOME_PATH[session.role]);
}

export async function logout() {
  await endSession();
  redirect("/login");
}
