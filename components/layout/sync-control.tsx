"use client";

import { clsx } from "clsx";
import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { triggerGhlSyncAction, type SyncActionScope, type SyncActionState } from "@/lib/ghl/actions";

const initialSyncActionState: SyncActionState = {
  ok: false,
  message: "",
  syncedClients: 0,
  successfulClients: 0,
  failedClients: 0,
  results: []
};

function SyncButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex min-w-[96px] items-center justify-center rounded-full border border-primary/15 bg-muted/70 px-4 py-2.5 text-sm font-bold text-primary shadow-sm transition hover:border-primary/30 hover:bg-muted disabled:cursor-not-allowed disabled:opacity-70"
    >
      {pending ? "Syncing..." : "Sync"}
    </button>
  );
}

export function SyncControl({ scope }: { scope: SyncActionScope }) {
  const router = useRouter();
  const action = triggerGhlSyncAction.bind(null, scope);
  const [state, formAction] = useActionState(action, initialSyncActionState);

  useEffect(() => {
    if (state.ok) {
      router.refresh();
    }
  }, [router, state.ok]);

  return (
    <div className="flex flex-col items-end gap-3">
      <form action={formAction}>
        <SyncButton />
      </form>
      {state.message ? (
        <div
          className={clsx(
            "max-w-[360px] rounded-[24px] border bg-card px-4 py-3 text-sm shadow-soft",
            state.ok ? "border-primary/15 text-foreground ring-1 ring-accent/15" : "border-danger/20 text-foreground ring-1 ring-danger/10"
          )}
        >
          <p className={clsx("font-semibold", state.ok ? "text-primary" : "text-danger")}>{state.message}</p>
          {state.ok ? (
            <p className="mt-1 text-foreground/70">
              {state.successfulClients}/{state.syncedClients} client syncs succeeded
              {state.failedClients ? `, ${state.failedClients} failed.` : "."}
            </p>
          ) : null}
          {state.results.length ? (
            <div className="mt-3 space-y-2">
              {state.results.slice(0, 3).map((result) => (
                <div key={`${result.client_name}-${result.status}`} className="rounded-2xl border border-border/70 bg-[rgb(var(--card-muted))]/70 px-3 py-2">
                  <p className="text-sm font-medium">{result.client_name}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.22em] text-foreground/50">{result.status}</p>
                  {result.status === "success" ? (
                    <p className="mt-1 text-xs text-foreground/70">
                      Leads {result.total_leads ?? 0} | Bookings {result.total_bookings ?? 0}
                    </p>
                  ) : null}
                  {result.error ? <p className="mt-1 text-xs text-danger">{result.error}</p> : null}
                </div>
              ))}
              {state.results.length > 3 ? (
                <p className="text-xs text-foreground/60">+{state.results.length - 3} more client results</p>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
