import { logoutAction } from "@/lib/auth/actions";

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button
        type="submit"
        className="rounded-sm border border-flux px-2 py-1 text-xs text-silkscreen/60 transition-colors hover:border-copper hover:text-silkscreen"
      >
        Çıkış
      </button>
    </form>
  );
}
