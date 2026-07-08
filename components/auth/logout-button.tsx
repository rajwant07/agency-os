import { logoutAction } from "@/lib/auth/actions";

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button className="rounded-full border px-4 py-2 text-sm font-medium" type="submit">
        Sign out
      </button>
    </form>
  );
}
