import { Suspense } from "react";
import { requireViewer } from "@/lib/server/auth";
import { listTeam } from "@/lib/server/dal/employees";

export default function ManagerPage() {
  return (
    <Suspense fallback={<p className="text-slate-500">Loading team…</p>}>
      <Team />
    </Suspense>
  );
}

async function Team() {
  const viewer = await requireViewer("manager");
  const team = await listTeam(viewer);

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Your team</h1>
      <p className="mt-1 text-slate-500">{team.length} people</p>
    </div>
  );
}
