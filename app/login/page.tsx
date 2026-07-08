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
    <main className="mx-auto max-w-3xl px-6 py-16">
      <PageHeader
        title="Login"
        description="Sign in with Supabase Auth. Successful logins redirect by role to the internal dashboard or client portal."
      />
      <PageSection>
        <div className="grid gap-4">
          {!hasSupabaseAuthEnv() ? (
            <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
              Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` to activate real auth.
            </div>
          ) : null}
          <LoginForm />
        </div>
      </PageSection>
    </main>
  );
}
