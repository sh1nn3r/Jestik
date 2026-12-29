"use client";

import { useActionState, useState } from "react";
import { submitLead, type LeadState } from "@/lib/leads";

export default function AlertForm({ ticker, label, price }: { ticker: string; label: string; price: number }) {
  const [state, action, pending] = useActionState<LeadState, FormData>(submitLead, { ok: false });
  const [dir, setDir] = useState<"below" | "above">("below");
  const suggested = Math.round((price * (dir === "below" ? 0.95 : 1.05)) / 100) * 100;

  if (state.ok)
    return <p className="rounded-xl bg-cc-accent px-4 py-3 text-sm text-cc-primary">Alert set. We&apos;ll email you when {label} crosses your price.</p>;

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="kind" value="alert" />
      <input type="hidden" name="ticker" value={ticker} />
      <input type="hidden" name="watch" value={label} />
      <input type="hidden" name="direction" value={dir} />
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="flex rounded-full bg-cc-secondary p-1 text-sm">
        {(["below", "above"] as const).map((d) => (
          <button key={d} type="button" onClick={() => setDir(d)} className={`flex-1 rounded-full py-1.5 ${dir === d ? "bg-white shadow-sm font-medium" : "text-cc-muted"}`}>
            {d === "below" ? "Drops below" : "Rises above"}
          </button>
        ))}
      </div>
      <div className="flex items-center rounded-xl border border-cc-border bg-white px-3.5 focus-within:border-cc-primary">
        <span className="text-cc-muted">$</span>
        <input key={dir} name="target_price" inputMode="numeric" defaultValue={suggested} className="w-full bg-transparent px-1.5 py-2.5 text-sm outline-none tabular-nums" aria-label="Target price" />
      </div>
      <input name="email" type="email" required placeholder="Email for the alert" className="w-full rounded-xl border border-cc-border bg-white px-3.5 py-2.5 text-sm outline-none focus:border-cc-primary" />
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button disabled={pending} className="w-full rounded-full border border-cc-primary px-4 py-2.5 text-sm font-medium text-cc-primary hover:bg-cc-accent disabled:opacity-60">
        {pending ? "Setting…" : "Set price alert"}
      </button>
    </form>
  );
}
