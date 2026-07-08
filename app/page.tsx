import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.4em] text-primary/60">Phase 1 MVP</p>
      <h1 className="mt-4 max-w-3xl text-5xl font-semibold leading-tight">
        Agency Dashboard OS with backend-only GoHighLevel sync architecture.
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-foreground/70">
        Supabase is the source of truth, client access is enforced with RLS, and GoHighLevel data is designed to flow
        through server-side sync routes instead of the browser.
      </p>
      <div className="mt-8 flex gap-4">
        <Link className="rounded-full bg-primary px-5 py-3 text-sm font-medium text-white" href="/login">
          Open login
        </Link>
        <Link className="rounded-full border px-5 py-3 text-sm font-medium" href="/dashboard/overview">
          View internal demo
        </Link>
      </div>
    </main>
  );
}
