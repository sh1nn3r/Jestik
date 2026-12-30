import type { Metadata } from "next";
import { Suspense } from "react";
import LeadForm from "@/components/site/LeadForm";
import Valuator from "@/components/site/Valuator";
import { getProductImages } from "@/lib/media";
import { getPublicMarket, spreadFor } from "@/lib/public";

export const metadata: Metadata = {
  title: "Value your watch",
  description: "A free, instant estimate for your Rolex, Patek Philippe, Audemars Piguet or Omega, from live wholesale dealer prices.",
};

async function ValuatorSection({ searchParams }: { searchParams: PageProps<"/value">["searchParams"] }) {
  const { ref } = await searchParams;
  const [market, images] = await Promise.all([getPublicMarket(), getProductImages()]);
  const models = market.models
    .filter((m) => m.quote.last > 0)
    .map((m) => ({
      ticker: m.model.ticker,
      brand: m.brand.name,
      label: `${m.model.name} · ${m.model.reference}`,
      value: m.quote.last,
      spread: spreadFor(m),
      sales: m.dealer?.n ?? 0,
      image: images[m.model.ticker]?.[0] ?? null,
    }))
    .sort((a, b) => a.brand.localeCompare(b.brand) || a.label.localeCompare(b.label));

  return <Valuator models={models} initial={typeof ref === "string" ? ref.toUpperCase() : undefined} />;
}

export default function ValuePage({ searchParams }: PageProps<"/value">) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-cc-muted">Free valuation</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">What is your watch worth?</h1>
      <p className="mt-3 max-w-2xl text-cc-muted">Choose the reference and tell us about its condition. The estimate comes from live dealer prices for the same watch.</p>
      <div className="mt-10">
        <Suspense fallback={<div className="h-96 rounded-2xl bg-cc-secondary animate-pulse" />}>
          <ValuatorSection searchParams={searchParams} />
        </Suspense>
      </div>
      <div id="manual" className="mt-16 max-w-2xl scroll-mt-24">
        <h2 className="text-3xl">Not listed? We&apos;ll value it by hand.</h2>
        <p className="mt-2 mb-5 text-sm text-cc-muted">Tell us the watch and how to reach you.</p>
        <LeadForm kind="valuation" showWatch cta="Request a valuation" />
      </div>
    </div>
  );
}
