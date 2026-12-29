import type { Metadata } from "next";
import Link from "next/link";
import PriceChart from "@/components/PriceChart";
import { Change } from "@/components/site/bits";
import { usd } from "@/lib/format";
import { getPublicMarket, topMovers } from "@/lib/public";

export const metadata: Metadata = {
  title: "Market update",
  description: "Where the luxury watch market is heading: index moves, the references rising and cooling, and what is trading most.",
};

const monthName = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

export default async function MarketPage() {
  const market = await getPublicMarket();
  const ix = market.composite;
  const movers = topMovers(market.models, "m1", 6);
  const yearly = topMovers(market.models, "y1", 3);
  const active = [...market.models].filter((m) => m.sales90d > 0).sort((a, b) => b.sales90d - a.sales90d).slice(0, 6);
  const brands = [...market.indexes].filter((b) => b.constituents.length >= 2).sort((a, b) => b.quote.m1.pct - a.quote.m1.pct);
  const dir = ix.quote.m1.pct > 0.3 ? "firmed" : ix.quote.m1.pct < -0.3 ? "softened" : "held steady";

  return (
    <article className="mx-auto max-w-4xl px-5 py-12">
      <p className="text-xs font-medium uppercase tracking-widest text-cc-muted">Market update · {monthName(market.asOf)}</p>
      <h1 className="mt-1 text-3xl sm:text-4xl font-semibold tracking-tight">The market {dir} this month</h1>
      <p className="mt-4 text-lg text-cc-muted">
        The {ix.name} moved <Change value={ix.quote.m1.pct} /> over 30 days and <Change value={ix.quote.y1.pct} /> over the year, across {ix.constituents.length} references.
        {brands[0] && <> {brands[0].brand?.name} led the brands at <Change value={brands[0].quote.m1.pct} />.</>}
      </p>

      <div className="mt-8 rounded-2xl border border-cc-border bg-white p-4">
        <PriceChart series={ix.series} kind="index" height={300} theme="light" />
      </div>

      <h2 className="mt-12 text-xl font-semibold">By brand, last 30 days</h2>
      <ul className="mt-3 divide-y divide-cc-border rounded-2xl border border-cc-border bg-white">
        {brands.map((b) => (
          <li key={b.symbol} className="flex justify-between px-4 py-3 text-sm">
            <span>{b.brand?.name}</span>
            <span className="flex gap-6"><Change value={b.quote.m1.pct} className="w-16 text-right" /><span className="w-16 text-right text-cc-muted"><Change value={b.quote.y1.pct} /></span></span>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-xs text-cc-muted">30-day and 1-year change.</p>

      <div className="mt-12 grid gap-8 md:grid-cols-2">
        {([["Rising", movers.up], ["Cooling", movers.down]] as const).map(([label, list]) => (
          <section key={label}>
            <h2 className="text-xl font-semibold">{label}</h2>
            <ul className="mt-3 divide-y divide-cc-border rounded-2xl border border-cc-border bg-white">
              {list.length ? list.map((m) => (
                <li key={m.model.ticker}>
                  <Link href={`/prices/${m.model.ticker}`} className="flex justify-between gap-3 px-4 py-3 text-sm hover:bg-cc-accent/40">
                    <span>{m.brand.name} {m.model.name}</span>
                    <Change value={m.quote.m1.pct} />
                  </Link>
                </li>
              )) : <li className="px-4 py-3 text-sm text-cc-muted">None this month.</li>}
            </ul>
          </section>
        ))}
      </div>

      {active.length > 0 && (
        <>
          <h2 className="mt-12 text-xl font-semibold">Most traded, last 90 days</h2>
          <ul className="mt-3 divide-y divide-cc-border rounded-2xl border border-cc-border bg-white">
            {active.map((m) => (
              <li key={m.model.ticker}>
                <Link href={`/prices/${m.model.ticker}`} className="flex justify-between px-4 py-3 text-sm hover:bg-cc-accent/40">
                  <span>{m.brand.name} {m.model.name}</span>
                  <span className="tabular-nums">{usd(m.quote.last)} · {m.sales90d} sales</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {yearly.up.length > 0 && (
        <p className="mt-12 text-cc-muted">
          Over twelve months the strongest performer was {yearly.up[0].brand.name} {yearly.up[0].model.name}, up {yearly.up[0].quote.y1.pct.toFixed(1)}%.
          {yearly.down[0] && <> The weakest was {yearly.down[0].brand.name} {yearly.down[0].model.name}, down {Math.abs(yearly.down[0].quote.y1.pct).toFixed(1)}%.</>}
        </p>
      )}
    </article>
  );
}
