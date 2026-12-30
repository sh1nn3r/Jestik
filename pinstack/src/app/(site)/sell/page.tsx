import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import LeadForm from "@/components/site/LeadForm";
import { Kicker } from "@/components/site/bits";
import { img } from "@/lib/media";
import { getPublicMarket } from "@/lib/public";

export const metadata: Metadata = {
  title: "Sell or consign your watch",
  description: "Sell your watch outright, consign it, or trade toward another. Offers backed by real market data.",
};

const WAYS = [
  ["Sell outright", "A firm offer and fast payment by wire once the watch is verified. The quickest route.", "Fastest"],
  ["Consign", "We market and sell the watch for you, so you keep more of the final price.", "Highest return"],
  ["Trade", "Put your watch’s value toward another piece from our inventory.", "Upgrade"],
];
const STEPS = [
  ["Send details and photos", "Dial, case back, clasp and papers. Phone photos are fine."],
  ["Get your offer", "Based on today’s market value for your reference, usually within one business day."],
  ["Ship insured or visit", "We cover fully insured shipping, or meet by appointment."],
  ["Verified and paid", "We inspect the watch, confirm the offer and pay by wire."],
];

async function Form({ searchParams }: { searchParams: PageProps<"/sell">["searchParams"] }) {
  const { ref } = await searchParams;
  const market = await getPublicMarket();
  const m = typeof ref === "string" ? market.models.find((x) => x.model.ticker === ref.toUpperCase()) : undefined;
  return (
    <LeadForm
      kind="sell"
      showKind
      showWatch
      cta="Request my offer"
      defaults={m ? { watch: `${m.brand.name} ${m.model.name} ${m.model.reference}` } : undefined}
      hidden={m ? { ticker: m.model.ticker } : {}}
    />
  );
}

export default function SellPage({ searchParams }: PageProps<"/sell">) {
  return (
    <>
      <section className="relative isolate overflow-hidden">
        <Image src={img("hero-3.jpg")} alt="" fill priority sizes="100vw" className="-z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/85 via-black/60 to-black/20" />
        <div className="mx-auto max-w-7xl px-5 py-24 text-white sm:py-32">
          <Kicker className="!text-white/60">Sell &amp; consign</Kicker>
          <h1 className="mt-3 max-w-2xl text-5xl sm:text-6xl">Sell your watch with real numbers behind the offer.</h1>
          <p className="mt-5 max-w-xl text-lg text-white/75">Every offer starts from live wholesale prices for your exact reference, so you know where it comes from.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="grid gap-5 md:grid-cols-3">
          {WAYS.map(([t, d, tag]) => (
            <div key={t} className="rounded-2xl border border-cc-border bg-white p-6">
              <span className="rounded-full bg-cc-accent px-3 py-1 text-xs font-medium text-cc-primary">{tag}</span>
              <h2 className="mt-4 text-2xl">{t}</h2>
              <p className="mt-2 text-sm text-cc-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 pb-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div>
          <Kicker>How it works</Kicker>
          <h2 className="mt-2 text-4xl">Four steps, no surprises</h2>
          <ol className="mt-8 space-y-6">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cc-primary font-display text-white">{i + 1}</span>
                <div><p className="font-medium">{t}</p><p className="mt-1 text-sm text-cc-muted">{d}</p></div>
              </li>
            ))}
          </ol>
        </div>
        <div id="form" className="scroll-mt-24 rounded-2xl border border-cc-border bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-3xl">Tell us about your watch</h2>
          <p className="mb-6 mt-2 text-sm text-cc-muted">We reply within one business day. No obligation.</p>
          <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-cc-secondary" />}>
            <Form searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
