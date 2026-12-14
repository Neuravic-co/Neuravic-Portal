export type Role = "admin" | "manager" | "member";

export function asRole(value: string): Role {
  return value === "admin" || value === "manager" ? value : "member";
}

/**
 * Admins and managers run the portal: they add tools, add and move people, create teams, and their own leave is
 * approved straight away. Members see and use everything else.
 */
export const canManage = (role: string) => asRole(role) !== "member";
