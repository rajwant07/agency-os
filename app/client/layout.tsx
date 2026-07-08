import type { PropsWithChildren } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { clientNav } from "@/components/layout/navigation";
import { requireClientProfile } from "@/lib/auth/session";
import { getClientPortalClient } from "@/lib/data/client-portal";
import { hasSupabaseAuthEnv } from "@/lib/supabase/config";

export default async function ClientLayout({ children }: PropsWithChildren) {
  const profile = hasSupabaseAuthEnv() ? await requireClientProfile() : null;
  const client = profile ? await getClientPortalClient(profile) : null;

  return (
    <AppShell
      title="Client Portal"
      nav={clientNav}
      userLabel={profile ? `${profile.full_name || profile.email} (${profile.role})` : undefined}
      syncScope={client ? { mode: "client", clientId: client.id, clientName: client.name } : null}
    >
      {children}
    </AppShell>
  );
}
