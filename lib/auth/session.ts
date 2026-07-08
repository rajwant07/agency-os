import { cache } from "react";
import { redirect } from "next/navigation";
import { getDefaultRedirect, isInternalRole } from "@/lib/permissions";
import { hasSupabaseAuthEnv } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export const getCurrentSession = cache(async function getCurrentSession() {
  if (!hasSupabaseAuthEnv()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { session }
  } = await supabase.auth.getSession();

  return session;
});

export const getCurrentProfile = cache(async function getCurrentProfile(): Promise<Profile | null> {
  const session = await getCurrentSession();

  if (!session) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, avatar_url")
    .eq("id", session.user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load profile: ${error.message}`);
  }

  return (data ? { ...data, client_id: null } : null) as Profile | null;
});

export async function requireAuthenticatedProfile() {
  const profile = await getCurrentProfile();

  if (!profile) {
    redirect("/login");
  }

  return profile;
}

export async function requireInternalProfile() {
  const profile = await requireAuthenticatedProfile();

  if (!isInternalRole(profile.role)) {
    redirect(getDefaultRedirect(profile.role));
  }

  return profile;
}

export async function requireClientProfile() {
  const profile = await requireAuthenticatedProfile();

  if (isInternalRole(profile.role)) {
    redirect(getDefaultRedirect(profile.role));
  }

  return profile;
}
