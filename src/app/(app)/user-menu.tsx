import { logout } from "@/app/login/actions";
import { getSession } from "@/lib/server/auth";
import { getEmployee } from "@/lib/server/dal/employees";

export async function UserMenu() {
  const session = await getSession();
  if (!session) return null;
  const me = await getEmployee(session, session.employeeId);

  return (
    <div className="flex items-center gap-4">
      <div className="text-right leading-tight">
        <p className="text-sm font-medium">{me.name}</p>
        <p className="text-xs text-slate-500">{me.jobTitle}</p>
      </div>
      <form action={logout}>
        <button
          type="submit"
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm transition hover:bg-slate-50"
        >
          Sign out
        </button>
      </form>
    </div>
  );
}
