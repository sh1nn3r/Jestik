import type { Metadata } from "next";
import LeadForm from "@/components/site/LeadForm";

export const metadata: Metadata = {
  title: "Sell or consign your watch",
  description: "Sell your watch outright, consign it, or trade toward another. Offers backed by real market data.",
};

const WAYS = [
  ["Sell outright", "A firm offer, paid by wire once the watch is verified. Usually the fastest route."],
  ["Consign", "We list and sell it for you and you keep more of the final price. Best when you're not in a hurry."],
  ["Trade", "Put the value toward another watch from our inventory."],
];

export default function SellPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12 grid gap-12 lg:grid-cols-2">
      <div>
        <p className="text-xs font-medium uppercase tracking-widest text-cc-muted">Sell &amp; consign</p>
        <h1 className="mt-1 text-3xl sm:text-4xl font-semibold tracking-tight">Three ways to move your watch</h1>
        <div className="mt-8 space-y-6">
          {WAYS.map(([t, d]) => (
            <div key={t} className="rounded-2xl border border-cc-border bg-white p-5">
              <h2 className="font-medium">{t}</h2>
              <p className="mt-1 text-sm text-cc-muted">{d}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-3xl border border-cc-border bg-white p-6 sm:p-8 self-start">
        <h2 className="text-xl font-semibold">Tell us about your watch</h2>
        <p className="mt-1 mb-6 text-sm text-cc-muted">We reply within one business day.</p>
        <LeadForm kind="sell" showKind showWatch cta="Send" />
      </div>
    </div>
  );
}
