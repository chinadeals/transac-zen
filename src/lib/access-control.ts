export function canViewAdminArea(role: string | null | undefined): role is "admin" {
  return role === "admin";
}