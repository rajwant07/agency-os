import type { Route } from "next";
import type { PropsWithChildren } from "react";
import { LogoutButton } from "@/components/auth/logout-button";
import { NavLink } from "@/components/layout/nav-link";
import { SyncControl } from "@/components/layout/sync-control";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import type { SyncActionScope } from "@/lib/ghl/actions";

export function AppShell({
  title,
  nav,
  children,
  userLabel,
  syncScope
}: PropsWithChildren<{ title: string; nav: { href: Route; label: string }[]; userLabel?: string; syncScope?: SyncActionScope | null }>) {
  return (
    <div className="min-h-screen">
      <div className="mx-auto grid min-h-screen max-w-[1500px] grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:px-6">
        <aside className="relative overflow-hidden rounded-[28px] border border-border/70 bg-card/86 p-6 shadow-soft backdrop-blur">
          <div className="absolute inset-x-6 top-0 h-28 rounded-b-[40px] bg-[linear-gradient(180deg,rgba(0,244,143,0.18),transparent)]" />
          <div className="relative mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.34em] text-primary/70">Agency OS</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight">{title}</h2>
            <p className="mt-2 text-sm text-foreground/65">Premium reporting, cleaner decision making, one workspace.</p>
          </div>
          <nav className="relative space-y-2">
            {nav.map((item) => (
              <NavLink key={item.href} href={item.href} label={item.label} />
            ))}
          </nav>
        </aside>
        <main className="space-y-6">
          <div className="rounded-[28px] border border-border/70 bg-card/78 px-5 py-4 shadow-soft backdrop-blur">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary/70">Secure Workspace</p>
                <p className="mt-1 text-sm text-foreground/68">
                  {userLabel ? `Signed in as ${userLabel}` : "Demo mode until Supabase auth is configured."}
                </p>
              </div>
              <div className="flex items-center gap-3 self-start md:self-auto">
                {syncScope ? <SyncControl scope={syncScope} /> : null}
                <ThemeToggle />
                <LogoutButton />
              </div>
            </div>
          </div>
          <div>{children}</div>
        </main>
      </div>
    </div>
  );
}
