import type { PropsWithChildren } from "react";
import { Search } from "lucide-react";
import { LogoutButton } from "@/components/auth/logout-button";
import { NavLink } from "@/components/layout/nav-link";
import type { AppNavItem, NavSection } from "@/components/layout/navigation";
import { SyncControl } from "@/components/layout/sync-control";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import type { SyncActionScope } from "@/lib/ghl/actions";

const navSections: NavSection[] = ["Home", "App", "Page"];

export function AppShell({
  title,
  nav,
  children,
  userLabel,
  syncScope
}: PropsWithChildren<{ title: string; nav: AppNavItem[]; userLabel?: string; syncScope?: SyncActionScope | null }>) {
  const statusText = userLabel ? `Signed in as ${userLabel}` : "Demo mode until Supabase auth is configured.";
  return (
    <div className="h-dvh overflow-hidden p-1.5 sm:p-2 lg:p-3">
      <div className="grid h-full min-h-0 w-full grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-[30px] bg-card shadow-soft ring-1 ring-border/70 lg:grid-cols-[270px_minmax(0,1fr)] lg:grid-rows-none">
        <aside className="shrink-0 border-b border-border/70 bg-card p-4 lg:h-full lg:border-b-0 lg:border-r lg:p-5">
          <div className="mb-8">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-full bg-[linear-gradient(135deg,rgb(var(--primary)),rgb(var(--accent)))] text-sm font-black text-primary-foreground shadow-lg shadow-primary/20">
                A
              </span>
              <div>
                <p className="text-sm font-bold tracking-tight text-foreground">Agency OS</p>
                <p className="text-xs font-medium text-foreground/55">{title}</p>
              </div>
            </div>
            <p className="mt-5 text-sm leading-6 text-foreground/60">Premium reporting, cleaner decision making, one workspace.</p>
          </div>

          <nav className="space-y-7">
            {navSections.map((section) => {
              const items = nav.filter((item) => item.section === section);

              if (items.length === 0) {
                return null;
              }

              return (
                <div key={section} className="space-y-2">
                  <p className="px-3 text-[0.68rem] font-bold uppercase tracking-[0.24em] text-foreground/40">{section}</p>
                  <div className="space-y-1">
                    {items.map((item) => (
                      <NavLink key={item.href} href={item.href} label={item.label} icon={item.icon} />
                    ))}
                  </div>
                </div>
              );
            })}
          </nav>
        </aside>

        <main className="flex min-h-0 min-w-0 flex-col bg-[rgb(var(--card-muted))]/45">
          <div className="shrink-0 border-b border-border/70 bg-card px-4 py-3 lg:px-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary/70">Secure Workspace</p>
                <p className="mt-1 text-sm text-foreground/70">{statusText}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div
                  aria-disabled="true"
                  aria-label="Search is visual only in this MVP"
                  className="flex min-w-[210px] items-center gap-2 rounded-full bg-muted/70 px-4 py-2.5 text-sm font-medium text-foreground/45 ring-1 ring-border/70"
                >
                  <Search className="size-4" aria-hidden="true" />
                  <span>Search reports</span>
                </div>
                {syncScope ? <SyncControl scope={syncScope} /> : null}
                <ThemeToggle />
                <LogoutButton />
              </div>
            </div>
          </div>

          <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 lg:px-5 lg:py-5">{children}</div>
        </main>
      </div>
    </div>
  );
}
