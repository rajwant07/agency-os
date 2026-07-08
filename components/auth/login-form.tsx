"use client";

import { useActionState } from "react";
import { loginAction, type AuthActionState } from "@/lib/auth/actions";

const initialState: AuthActionState = {};

export function LoginForm({ defaultEmail = "" }: { defaultEmail?: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="grid gap-4">
      <label className="grid gap-2">
        <span className="text-sm font-medium">Email</span>
        <input className="rounded-lg border bg-white px-4 py-3" name="email" type="email" defaultValue={defaultEmail} />
      </label>
      <label className="grid gap-2">
        <span className="text-sm font-medium">Password</span>
        <input className="rounded-lg border bg-white px-4 py-3" name="password" type="password" />
      </label>
      {state.error ? <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{state.error}</div> : null}
      <button
        className="w-fit rounded-full bg-primary px-5 py-3 text-sm font-medium text-white disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
