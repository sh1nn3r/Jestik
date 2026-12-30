import type { Metadata } from "next";
import LeadForm from "@/components/site/LeadForm";
import { Kicker } from "@/components/site/bits";
import { STORE_ORIGIN } from "@/lib/catalog";

export const metadata: Metadata = { title: "Contact", description: "Questions about a price, a valuation or selling your watch? Get in touch." };

export default function ContactPage() {
  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-5 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div>
        <Kicker>Contact</Kicker>
        <h1 className="mt-2 text-4xl sm:text-5xl">Talk to a specialist</h1>
        <p className="mt-5 text-cc-muted">Questions about a price, a valuation or selling a watch. We usually reply within one business day.</p>
        <div className="mt-8 space-y-4 text-sm">
          <div className="rounded-2xl border border-cc-border bg-white p-5">
            <p className="font-medium">Selling a watch?</p>
            <p className="mt-1 text-cc-muted">The fastest route is the <a href="/sell" className="text-cc-primary hover:underline">sell form</a>, with photos.</p>
          </div>
          <div className="rounded-2xl border border-cc-border bg-white p-5">
            <p className="font-medium">Looking to buy?</p>
            <p className="mt-1 text-cc-muted">Browse current inventory at <a href={STORE_ORIGIN} className="text-cc-primary hover:underline">Chrono Candy ↗</a></p>
          </div>
        </div>
      </div>
      <div className="rounded-2xl border border-cc-border bg-white p-6 shadow-sm sm:p-8">
        <h2 className="mb-6 text-3xl">Send a message</h2>
        <LeadForm kind="contact" cta="Send message" />
      </div>
    </div>
  );
}
