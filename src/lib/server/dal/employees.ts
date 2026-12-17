import "server-only";
import type { Employee, Viewer } from "@/lib/domain";
import { getSupabase } from "../supabase";
import { databaseError, forbidden, notFound } from "./errors";
import { EMPLOYEE_COLUMNS, toEmployee } from "./mappers";

/**
 * Look up a person by login handle. Used only by the login flow, before there is a viewer.
 */
export async function findEmployeeByUsername(username: string): Promise<Employee | null> {
  const { data, error } = await getSupabase()
    .from("employees")
    .select(EMPLOYEE_COLUMNS)
    .eq("username", username.trim().toLowerCase())
    .maybeSingle();
  if (error) throw databaseError("findEmployeeByUsername", error);
  return data ? toEmployee(data) : null;
}

/**
 * Throws unless the viewer may see this employee's data: themselves, or their direct manager.
 */
export async function assertCanViewEmployee(viewer: Viewer, employeeId: string): Promise<void> {
  if (viewer.employeeId === employeeId) return;
  if (viewer.role !== "manager") throw forbidden();
  await assertManagesEmployee(viewer, employeeId);
}

/**
 * Throws unless the viewer is a manager and the employee reports to them.
 */
export async function assertManagesEmployee(viewer: Viewer, employeeId: string): Promise<void> {
  if (viewer.role !== "manager") throw forbidden("Only managers can do this.");
  const { data, error } = await getSupabase()
    .from("employees")
    .select("id")
    .eq("id", employeeId)
    .eq("manager_id", viewer.employeeId)
    .maybeSingle();
  if (error) throw databaseError("assertManagesEmployee", error);
  if (!data) throw forbidden("This person is not on your team.");
}

/** One employee, if the viewer is allowed to see them. */
export async function getEmployee(viewer: Viewer, employeeId: string): Promise<Employee> {
  await assertCanViewEmployee(viewer, employeeId);
  const { data, error } = await getSupabase()
    .from("employees")
    .select(EMPLOYEE_COLUMNS)
    .eq("id", employeeId)
    .maybeSingle();
  if (error) throw databaseError("getEmployee", error);
  if (!data) throw notFound("Employee not found.");
  return toEmployee(data);
}

/** The manager's direct reports, sorted by name. */
export async function listTeam(viewer: Viewer): Promise<Employee[]> {
  if (viewer.role !== "manager") throw forbidden("Only managers have a team view.");
  const { data, error } = await getSupabase()
    .from("employees")
    .select(EMPLOYEE_COLUMNS)
    .eq("manager_id", viewer.employeeId)
    .order("name");
  if (error) throw databaseError("listTeam", error);
  return data.map(toEmployee);
}
