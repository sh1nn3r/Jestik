"use client";

import { useActionState } from "react";
import { submitLead, type LeadState } from "@/lib/leads";

const field = "w-full rounded-xl border border-cc-border bg-white px-3.5 py-2.5 text-sm outline-none focus:border-cc-primary";

export default function LeadForm({
  kind = "valuation",
  hidden = {},
  showKind = false,
  showWatch = false,
  cta = "Request a firm offer",
  defaults = {},
}: {
  kind?: string;
  hidden?: Record<string, string>;
  showKind?: boolean;
  showWatch?: boolean;
  cta?: string;
  defaults?: { watch?: string };
}) {
  const [state, action, pending] = useActionState<LeadState, FormData>(submitLead, { ok: false });

  if (state.ok)
    return (
      <div className="rounded-2xl border border-cc-primary/30 bg-cc-accent p-6">
        <p className="font-medium text-cc-primary">Thanks, we have it.</p>
        <p className="mt-1 text-sm text-cc-muted">We usually reply within one business day. Have photos of the dial, case back and papers ready.</p>
      </div>
    );

  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {!showKind && <input type="hidden" name="kind" value={kind} />}
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {showKind && (
        <select name="kind" defaultValue={kind} className={`${field} sm:col-span-2`} aria-label="What would you like to do?">
          <option value="sell">Sell my watch</option>
          <option value="consign">Consign my watch</option>
          <option value="trade">Trade toward another watch</option>
          <option value="valuation">Just a valuation</option>
        </select>
      )}
      {showWatch && <input name="watch" defaultValue={defaults.watch} placeholder="Watch (brand, model, reference)" className={`${field} sm:col-span-2`} required />}
      <input name="name" placeholder="Name" className={field} required autoComplete="name" />
      <input name="phone" placeholder="Phone / WhatsApp" className={field} autoComplete="tel" />
      <input name="email" type="email" placeholder="Email" className={`${field} sm:col-span-2`} autoComplete="email" />
      <textarea name="message" placeholder="Anything else: service history, extra links, asking price" rows={3} className={`${field} sm:col-span-2`} />
      {state.error && <p className="sm:col-span-2 text-sm text-red-600">{state.error}</p>}
      <button disabled={pending} className="sm:col-span-2 rounded-full bg-cc-primary px-5 py-3 text-sm font-medium text-white hover:bg-cc-primary-hover disabled:opacity-60">
        {pending ? "Sending…" : cta}
      </button>
    </form>
  );
}
