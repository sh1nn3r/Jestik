"use client";

import { useActionState } from "react";
import { login } from "@/lib/admin-actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action} className="mx-auto mt-24 max-w-sm rounded-2xl border border-cc-border bg-white p-8">
      <p className="text-lg font-medium">Pinstack admin</p>
      <p className="mt-1 text-sm text-cc-muted">Sign in to manage watch photos.</p>
      <input name="password" type="password" required autoFocus autoComplete="current-password" placeholder="Password" className="mt-6 w-full rounded-xl border border-cc-border px-3.5 py-2.5 text-sm outline-none focus:border-cc-ink" />
      {state.error && <p className="mt-2 text-sm text-red-600">{state.error}</p>}
      <button disabled={pending} className="mt-4 w-full rounded-full bg-cc-ink py-2.5 text-sm font-medium text-white disabled:opacity-60">{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
