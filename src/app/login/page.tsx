import type { Metadata } from "next";
import { DEMO_PASSWORD } from "@/lib/server/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in · Crystal People" };

export default function LoginPage() {
  return (
    <main className="grid flex-1 lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-gradient-to-br from-sky-900 via-sky-800 to-cyan-700 p-12 text-white lg:flex">
        <p className="text-sm font-semibold tracking-widest text-sky-200 uppercase">
          Crystal Group
        </p>
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Crystal People</h1>
          <p className="mt-4 max-w-md text-lg text-sky-100">
            Monthly check-ins for the team. Managers score and give feedback, employees see how
            they&apos;re doing over time.
          </p>
        </div>
        <p className="text-sm text-sky-200">Demo data only — all names are made up.</p>
      </section>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <h2 className="text-2xl font-semibold tracking-tight">Sign in</h2>
          <p className="mt-1 mb-6 text-sm text-slate-500">Use one of the demo accounts below.</p>
          <LoginForm demoPassword={DEMO_PASSWORD} />
        </div>
      </section>
    </main>
  );
}
