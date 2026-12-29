import Link from "next/link";
import { Change, PriceCard, Section, btn, btnGhost } from "@/components/site/bits";
import { usd } from "@/lib/format";
import { getPublicMarket, topMovers } from "@/lib/public";

export default async function Home() {
  const market = await getPublicMarket();
  const traded = [...market.models].filter((m) => m.sales.length).sort((a, b) => b.sales.length - a.sales.length);
  const movers = topMovers(market.models);
  const featured = traded.slice(0, 8);
  const ix = market.composite;
  const brandIx = market.indexes.filter((i) => i.constituents.length >= 2);

  return (
    <>
      <section className="bg-gradient-to-b from-cc-accent/70 to-cc-bg">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:py-24 grid gap-10 lg:grid-cols-[1.2fr_1fr] items-center">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-cc-primary/80">Rolex · Patek Philippe · Audemars Piguet · Omega</p>
            <h1 className="mt-3 text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.05]">
              Know what your watch is worth today.
            </h1>
            <p className="mt-5 text-lg text-cc-muted max-w-xl">
              Free valuations built on real completed sales, live prices for {market.models.length} references, and a monthly read on where the market is heading.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/value" className={btn}>Value your watch</Link>
              <Link href="/prices" className={btnGhost}>Browse prices</Link>
            </div>
          </div>
          <div className="rounded-3xl border border-cc-border bg-white p-6 shadow-sm">
            <p className="text-xs uppercase tracking-widest text-cc-muted">{ix.name}</p>
            <div className="mt-2 flex items-baseline gap-3">
              <span className="text-4xl font-semibold tabular-nums">{ix.quote.last.toFixed(1)}</span>
              <Change value={ix.quote.y1.pct} className="text-base" />
              <span className="text-xs text-cc-muted">1 year</span>
            </div>
            <ul className="mt-5 divide-y divide-cc-border text-sm">
              {brandIx.slice(0, 5).map((b) => (
                <li key={b.symbol} className="flex items-center justify-between py-2.5">
                  <span>{b.brand?.name}</span>
                  <span className="flex gap-4">
                    <span className="tabular-nums text-cc-muted">{b.quote.last.toFixed(1)}</span>
                    <Change value={b.quote.m1.pct} className="w-16 text-right" />
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-cc-muted">Index base 1000 · 30-day change · as of {market.asOf}</p>
          </div>
        </div>
      </section>

      <Section kicker="Most traded" title="Prices right now" action={<Link href="/prices" className="text-sm text-cc-primary hover:underline">All prices →</Link>}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((m) => <PriceCard key={m.model.ticker} m={m} />)}
        </div>
      </Section>

      <section className="bg-cc-primary text-white">
        <div className="mx-auto max-w-6xl px-5 py-14 grid gap-8 md:grid-cols-3">
          {[
            ["1", "Tell us the watch", "Reference, year, condition and whether you have the box and papers."],
            ["2", "See its value instantly", "A range drawn from completed sales of the same reference, adjusted for your watch."],
            ["3", "Get a firm offer", "Send photos and we come back with an offer to buy, consign or trade."],
          ].map(([n, t, d]) => (
            <div key={n}>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm">{n}</span>
              <h3 className="mt-4 text-lg font-medium">{t}</h3>
              <p className="mt-2 text-sm text-white/70">{d}</p>
            </div>
          ))}
          <div className="md:col-span-3">
            <Link href="/value" className="inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-medium text-cc-primary hover:bg-cc-accent">Start a valuation</Link>
          </div>
        </div>
      </section>

      <Section kicker="Market update" title="What moved this month" action={<Link href="/market" className="text-sm text-cc-primary hover:underline">Full update →</Link>}>
        <div className="grid gap-6 md:grid-cols-2">
          {([["Rising", movers.up], ["Cooling", movers.down]] as const).map(([label, list]) => (
            <div key={label} className="rounded-2xl border border-cc-border bg-white p-5">
              <h3 className="text-sm font-medium text-cc-muted">{label}</h3>
              <ul className="mt-3 divide-y divide-cc-border">
                {list.length ? list.map((m) => (
                  <li key={m.model.ticker}>
                    <Link href={`/prices/${m.model.ticker}`} className="flex items-center justify-between py-3 hover:text-cc-primary">
                      <span className="text-sm"><span className="text-cc-muted">{m.brand.name}</span> {m.model.name}</span>
                      <span className="flex gap-4 text-sm">
                        <span className="tabular-nums">{usd(m.quote.last)}</span>
                        <Change value={m.quote.m1.pct} className="w-16 text-right" />
                      </span>
                    </Link>
                  </li>
                )) : <li className="py-3 text-sm text-cc-muted">Nothing notable this month.</li>}
              </ul>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
