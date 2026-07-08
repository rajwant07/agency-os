"use client";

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
      className="inline-flex min-w-[112px] items-center justify-center rounded-full border border-primary/30 bg-[linear-gradient(135deg,rgba(0,244,143,0.18),rgba(0,244,143,0.08))] px-4 py-2 text-sm font-semibold text-foreground shadow-soft transition hover:border-primary/50 hover:bg-[linear-gradient(135deg,rgba(0,244,143,0.24),rgba(0,244,143,0.12))] disabled:cursor-not-allowed disabled:opacity-70"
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
          className={`max-w-[360px] rounded-[22px] border px-4 py-3 text-sm shadow-soft backdrop-blur ${
            state.ok
              ? "border-primary/20 bg-[linear-gradient(180deg,rgba(0,244,143,0.12),rgba(0,244,143,0.03))]"
              : "border-danger/20 bg-danger/8"
          }`}
        >
          <p className="font-semibold">{state.message}</p>
          {state.ok ? (
            <p className="mt-1 text-foreground/70">
              {state.successfulClients}/{state.syncedClients} client syncs succeeded
              {state.failedClients ? `, ${state.failedClients} failed.` : "."}
            </p>
          ) : null}
          {state.results.length ? (
            <div className="mt-3 space-y-2">
              {state.results.slice(0, 3).map((result) => (
                <div key={`${result.client_name}-${result.status}`} className="rounded-2xl border border-border/60 bg-background/55 px-3 py-2">
                  <p className="text-sm font-medium">{result.client_name}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.22em] text-foreground/55">{result.status}</p>
                  {result.status === "success" ? (
                    <p className="mt-1 text-xs text-foreground/68">
                      Leads {result.total_leads ?? 0} | Bookings {result.total_bookings ?? 0}
                    </p>
                  ) : null}
                  {result.error ? <p className="mt-1 text-xs text-danger">{result.error}</p> : null}
                </div>
              ))}
              {state.results.length > 3 ? (
                <p className="text-xs text-foreground/58">+{state.results.length - 3} more client results</p>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
