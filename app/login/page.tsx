import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { PageHeader, PageSection } from "@/components/ui";
import { getCurrentProfile } from "@/lib/auth/session";
import { hasSupabaseAuthEnv } from "@/lib/supabase/config";

export default async function LoginPage() {
  const profile = await getCurrentProfile();

  if (profile) {
    redirect(profile.role === "client_marketing_manager" || profile.role === "client_owner" ? "/client/overview" : "/dashboard/overview");
  }

  return (
    <main className="h-dvh overflow-hidden p-1.5 sm:p-2 lg:p-3">
      <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-[30px] bg-card shadow-soft ring-1 ring-border/70">
        <div className="h-full w-full overflow-y-auto p-4 sm:p-6">
          <div className="mx-auto grid min-h-full max-w-3xl content-center gap-5">
            <PageHeader
              title="Login"
              description="Sign in with Supabase Auth. Successful logins redirect by role to the internal dashboard or client portal."
              eyebrow="Secure Access"
            />
            <PageSection>
              <div className="grid gap-4">
                {!hasSupabaseAuthEnv() ? (
                  <div className="rounded-2xl bg-danger/10 p-4 text-sm font-medium text-danger ring-1 ring-danger/15">
                    Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` to activate real auth.
                  </div>
                ) : null}
                <LoginForm />
              </div>
            </PageSection>
          </div>
        </div>
      </div>
    </main>
  );
}
