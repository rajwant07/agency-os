import type { PropsWithChildren } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { internalNav } from "@/components/layout/navigation";
import { requireInternalProfile } from "@/lib/auth/session";
import { hasSupabaseAuthEnv } from "@/lib/supabase/config";

export default async function DashboardLayout({ children }: PropsWithChildren) {
  const profile = hasSupabaseAuthEnv() ? await requireInternalProfile() : null;

  return (
    <AppShell
      title="Internal Dashboard"
      nav={internalNav}
      userLabel={profile ? `${profile.full_name || profile.email} (${profile.role})` : undefined}
      syncScope={{ mode: "agency" }}
    >
      {children}
    </AppShell>
  );
}
