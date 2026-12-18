"use client";

import { useFormStatus } from "react-dom";

// Lives inside the sign-out <form>, so useFormStatus knows when the logout action is running.
export function SignOutButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-1.5 text-sm transition hover:bg-slate-50 disabled:cursor-wait disabled:opacity-70"
    >
      {pending && (
        <span
          aria-hidden
          className="size-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600"
        />
      )}
      {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}
