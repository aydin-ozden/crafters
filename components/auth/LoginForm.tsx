"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, type AuthActionState } from "@/lib/auth/actions";

const initialState: AuthActionState = {};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="username" className="mb-1 block font-mono text-xs uppercase tracking-wide text-silkscreen/70">
          Kullanıcı Adı
        </label>
        <input
          id="username"
          name="username"
          autoComplete="username"
          required
          className="w-full rounded-sm border border-flux bg-pcb px-3 py-2 text-silkscreen outline-none focus:border-copper"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block font-mono text-xs uppercase tracking-wide text-silkscreen/70">
          Şifre
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="w-full rounded-sm border border-flux bg-pcb px-3 py-2 text-silkscreen outline-none focus:border-copper"
        />
      </div>
      {state.error && <p className="text-sm text-rarity-uncommon">{state.error}</p>}
      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-sm bg-copper py-2 font-semibold text-pcb transition-colors hover:bg-copper/90 disabled:opacity-60"
      >
        {isPending ? "Giriş yapılıyor..." : "GİRİŞ YAP"}
      </button>
      <p className="text-center text-sm text-silkscreen/60">
        Hesabın yok mu?{" "}
        <Link href="/kayit" className="text-gold hover:underline">
          Kayıt ol
        </Link>
      </p>
      <p className="text-center font-mono text-xs text-silkscreen/40">demo / demo1234</p>
    </form>
  );
}
