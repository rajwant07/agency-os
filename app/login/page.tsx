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
    <main className="min-h-screen px-4 py-8 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-4xl items-center justify-center">
        <div className="w-full rounded-[34px] bg-card p-4 shadow-soft ring-1 ring-border/70 sm:p-6">
          <div className="grid gap-6">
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
