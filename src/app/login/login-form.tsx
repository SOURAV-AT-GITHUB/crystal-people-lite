"use client";

import { useActionState, useLayoutEffect, useRef } from "react";
import { Spinner } from "@/components/skeleton";
import { login, type LoginState } from "./actions";

const DEMO_ACCOUNTS = [
  { username: "anita", name: "Anita Desai", note: "Manager" },
  { username: "ravi", name: "Ravi Kumar", note: "Cold Room Operator" },
  { username: "arjun", name: "Arjun Mehta", note: "Forklift Operator" },
  { username: "sneha", name: "Sneha Iyer", note: "Dispatch Coordinator" },
];

export function LoginForm({ demoPassword }: { demoPassword: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  // Next keeps this page alive (hidden) after sign-in. Clear the password when it is hidden,
  // so it isn't left in the page or shown again after signing out.
  useLayoutEffect(() => {
    const password = passwordRef.current;
    return () => {
      if (password) password.value = "";
    };
  }, []);

  function fill(username: string) {
    if (usernameRef.current) usernameRef.current.value = username;
    if (passwordRef.current) passwordRef.current.value = demoPassword;
  }

  return (
    <>
      <form action={action} className="space-y-4">
        <div>
          <label htmlFor="username" className="block text-sm font-medium text-slate-700">
            Username
          </label>
          <input
            ref={usernameRef}
            id="username"
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            defaultValue={state.username}
            required
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 shadow-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-200 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-slate-700">
            Password
          </label>
          <input
            ref={passwordRef}
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 shadow-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-200 focus:outline-none"
          />
        </div>

        {state.error && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-700 px-4 py-2.5 font-medium text-white shadow-sm transition hover:bg-sky-800 disabled:cursor-wait disabled:opacity-70"
        >
          {pending && <Spinner />}
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <div className="mt-8 border-t border-slate-200 pt-6">
        <p className="text-sm font-medium text-slate-700">Demo accounts</p>
        <p className="mt-1 text-xs text-slate-500">
          Click one to fill the form. Password for everyone is{" "}
          <code className="rounded bg-slate-100 px-1">{demoPassword}</code>. Any employee can sign
          in with their first name.
        </p>
        <ul className="mt-3 grid grid-cols-2 gap-2">
          {DEMO_ACCOUNTS.map((account) => (
            <li key={account.username}>
              <button
                type="button"
                onClick={() => fill(account.username)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-left transition hover:border-sky-300 hover:bg-sky-50"
              >
                <span className="block text-sm font-medium">{account.name}</span>
                <span className="block text-xs text-slate-500">{account.note}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
