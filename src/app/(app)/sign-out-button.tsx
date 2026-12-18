"use client";

import { useFormStatus } from "react-dom";
import { Spinner } from "@/components/skeleton";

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
      {pending && <Spinner className="text-slate-500" />}
      {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}
