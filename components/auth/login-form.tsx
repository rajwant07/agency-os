"use client";

import { useActionState } from "react";
import { loginAction, type AuthActionState } from "@/lib/auth/actions";

const initialState: AuthActionState = {};

export function LoginForm({ defaultEmail = "" }: { defaultEmail?: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="grid gap-4">
      <label className="grid gap-2">
        <span className="text-sm font-semibold text-foreground/70">Email</span>
        <input className="rounded-2xl border border-border/70 bg-card px-4 py-3 text-sm font-medium text-foreground shadow-sm outline-none transition focus:border-primary/40 focus:ring-2 focus:ring-primary/10" name="email" type="email" defaultValue={defaultEmail} />
      </label>
      <label className="grid gap-2">
        <span className="text-sm font-semibold text-foreground/70">Password</span>
        <input className="rounded-2xl border border-border/70 bg-card px-4 py-3 text-sm font-medium text-foreground shadow-sm outline-none transition focus:border-primary/40 focus:ring-2 focus:ring-primary/10" name="password" type="password" />
      </label>
      {state.error ? <div className="rounded-2xl bg-danger/10 p-4 text-sm font-medium text-danger ring-1 ring-danger/15">{state.error}</div> : null}
      <button
        className="w-fit rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-sm transition hover:bg-primary/90 disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
