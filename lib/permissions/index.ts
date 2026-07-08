import type { AppRole } from "@/lib/types";

export const INTERNAL_ROLES: AppRole[] = ["owner", "admin", "viewer", "account_manager"];
export const CLIENT_ROLES: AppRole[] = ["client_owner", "client_marketing_manager"];

export function isInternalRole(role: AppRole) {
  return INTERNAL_ROLES.includes(role);
}

export function canAccessSettings(role: AppRole) {
  return role === "owner" || role === "admin";
}

export function getDefaultRedirect(role: AppRole) {
  return isInternalRole(role) ? "/dashboard/overview" : "/client/overview";
}
