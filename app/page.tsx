import Link from "next/link";

const platformHighlights = ["Client-scoped RLS", "Server-side GHL sync", "Internal and client portals"];

export default function HomePage() {
  return (
    <main className="h-dvh overflow-hidden p-1.5 sm:p-2 lg:p-3">
      <div className="h-full w-full overflow-hidden rounded-[30px] bg-card shadow-soft ring-1 ring-border/70">
        <section className="h-full overflow-y-auto p-5 sm:p-8 lg:p-10">
          <div className="grid min-h-full gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.34em] text-primary/70">Phase 1 MVP</p>
              <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl">
                Agency Dashboard OS with backend-only GoHighLevel sync architecture.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-foreground/65">
                Supabase is the source of truth, client access is enforced with RLS, and GoHighLevel data is designed to flow
                through server-side sync routes instead of the browser.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link className="rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-sm transition hover:bg-primary/90" href="/login">
                  Open login
                </Link>
                <Link className="rounded-full border border-border/70 bg-card px-5 py-3 text-sm font-bold text-foreground/70 shadow-sm transition hover:border-primary/30 hover:bg-muted/60 hover:text-primary" href="/dashboard/overview">
                  View internal demo
                </Link>
              </div>
            </div>
            <div className="rounded-[30px] bg-[linear-gradient(135deg,rgba(241,238,255,0.95),rgba(224,242,254,0.9))] p-5 ring-1 ring-border/70">
              <div className="space-y-3">
                {platformHighlights.map((item) => (
                  <div key={item} className="rounded-2xl bg-card/80 px-4 py-3 text-sm font-semibold text-foreground/70 shadow-sm">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
