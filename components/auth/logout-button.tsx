import { logoutAction } from "@/lib/auth/actions";

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button className="rounded-full border border-border/70 bg-card px-4 py-2.5 text-sm font-semibold text-foreground/72 shadow-sm transition hover:border-danger/30 hover:bg-danger/5 hover:text-danger" type="submit">
        Sign out
      </button>
    </form>
  );
}
