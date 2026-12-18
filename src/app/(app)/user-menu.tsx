import { logout } from "@/app/login/actions";
import { getSession } from "@/lib/server/auth";
import { getEmployee } from "@/lib/server/dal/employees";
import { SignOutButton } from "./sign-out-button";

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
        <SignOutButton />
      </form>
    </div>
  );
}
