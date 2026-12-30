import Image from "next/image";
import Link from "next/link";
import PriceChart from "@/components/PriceChart";
import HomeTabs from "@/components/site/HomeTabs";
import { PriceCard, Section, WatchImage } from "@/components/site/bits";
import { FAQ, GUIDES } from "@/lib/content";
import { usd } from "@/lib/format";
import { brandCard, getProductImages, img } from "@/lib/media";
import { getPublicMarket, topMovers } from "@/lib/public";
import type { ModelView } from "@/lib/types";

export default async function Home() {
  const [market, images] = await Promise.all([getPublicMarket(), getProductImages()]);
  const priced = market.models.filter((m) => m.quote.last > 0);
  const traded = [...priced].sort((a, b) => (b.dealer?.n ?? b.sales.length) - (a.dealer?.n ?? a.sales.length));
  const rising = [...priced].filter((m) => m.sales.length).sort((a, b) => b.quote.y1.pct - a.quote.y1.pct);
  const under = traded.filter((m) => m.quote.last < 20000);
  const grails = [...priced].filter((m) => m.quote.last >= 50000).sort((a, b) => b.quote.last - a.quote.last);
  const movers = topMovers(priced, "y1", 5);
  const ix = market.composite;
  const totalAsks = priced.reduce((n, m) => n + (m.dealer?.n ?? 0), 0);
  const brands = market.brands
    .map((b) => ({ b, models: priced.filter((m) => m.brand.slug === b.slug) }))
    .filter((x) => x.models.length)
    .sort((a, b) => b.models.length - a.models.length);
  const photo = (m: ModelView) => images[m.model.ticker]?.[0];
  const grid = (list: ModelView[]) => (
    <>
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
        {list.slice(0, 8).map((m) => <PriceCard key={m.model.ticker} m={m} image={photo(m)} />)}
      </div>
      <div className="mt-10 text-center">
        <Link href="/prices" className="inline-flex rounded-full border border-cc-border bg-white px-6 py-2.5 text-sm font-medium hover:border-cc-fg/30">View all {priced.length} prices</Link>
      </div>
    </>
  );

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-cc-ink text-white">
        <div className="mx-auto grid max-w-[1320px] items-center gap-8 px-5 pt-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:pt-0">
          <div className="py-4 md:py-20">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/60">{totalAsks ? `Prices from ${totalAsks.toLocaleString("en-US")} dealer prices this month` : "Live wholesale prices"}</p>
            <h1 className="mt-4 max-w-xl text-4xl leading-[1.08] sm:text-5xl">Know what any luxury watch is worth today.</h1>
            <p className="mt-4 max-w-lg text-white/70">Live market prices, instant valuations and offers to buy, consign or trade, for Rolex, Patek Philippe, Audemars Piguet and more.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/value" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-cc-ink hover:bg-white/90">Value my watch <span aria-hidden>›</span></Link>
              <Link href="/prices" className="inline-flex items-center rounded-full border border-white/25 px-6 py-3 text-sm font-medium hover:bg-white/10">Browse prices</Link>
            </div>
          </div>
          <div className="relative h-72 sm:h-96 md:h-[460px]">
            <Image src={img("hero-5712-cutout.png")} alt="Patek Philippe Nautilus 5712" fill priority sizes="(min-width:768px) 45vw, 100vw" className="object-contain object-bottom md:object-right-bottom" />
            <Link href="/market" className="absolute bottom-6 left-0 rounded-xl bg-white/10 px-4 py-3 backdrop-blur hover:bg-white/15">
              <p className="text-[11px] uppercase tracking-wider text-white/60">{ix.name}</p>
              <p className="mt-0.5 flex items-baseline gap-2"><span className="text-2xl font-medium tabular-nums">{ix.quote.last.toFixed(1)}</span><span className={`text-xs ${ix.quote.y1.pct >= 0 ? "text-emerald-300" : "text-red-300"}`}>{ix.quote.y1.pct >= 0 ? "▲" : "▼"} {Math.abs(ix.quote.y1.pct).toFixed(1)}% 1y</span></p>
            </Link>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <section className="mx-auto max-w-[1320px] px-5 pt-8 pb-12 sm:pb-16">
        <HomeTabs
          tabs={[
            { id: "traded", label: "Most listed", panel: grid(traded) },
            { id: "rising", label: "Rising", panel: grid(rising) },
            ...(under.length >= 4 ? [{ id: "under", label: "Under $20k", panel: grid(under) }] : []),
            ...(grails.length >= 4 ? [{ id: "grails", label: "$50k and up", panel: grid(grails) }] : []),
          ]}
        />
      </section>

      {/* Trust strip */}
      <section className="mx-auto max-w-[1320px] px-5 pb-4">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="rounded-2xl border border-cc-border bg-white p-6 sm:p-8">
            <p className="text-lg font-medium">Prices from the live wholesale market</p>
            <p className="mt-2 max-w-lg text-sm text-cc-muted">Every number comes from what dealers are asking for the exact reference right now, across thousands of wholesale listings, with outliers removed.</p>
            <ul className="mt-5 flex flex-wrap gap-2 text-sm">
              {["Live dealer prices", "Exact references and dials", "Updated daily"].map((t) => (
                <li key={t} className="flex items-center gap-1.5 rounded-full bg-cc-accent px-3 py-1.5 text-cc-primary">
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2"><path d="m3.5 8.5 3 3 6-7" /></svg>{t}
                </li>
              ))}
            </ul>
            <Link href="/about" className="mt-6 inline-flex rounded-full border border-cc-border px-5 py-2 text-sm hover:border-cc-fg/30">How we price</Link>
          </div>
          <div className="flex flex-col justify-between rounded-2xl border border-cc-border bg-white p-6 sm:p-8">
            <div>
              <p className="text-lg font-medium">Selling a watch?</p>
              <p className="mt-2 text-sm text-cc-muted">See its value in under a minute, then get a firm offer to buy, consign or trade. No obligation.</p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/value" className="rounded-full bg-cc-ink px-5 py-2 text-sm font-medium text-white hover:bg-cc-primary">Get a valuation</Link>
              <Link href="/sell" className="rounded-full border border-cc-border px-5 py-2 text-sm hover:border-cc-fg/30">Sell or consign</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Brands */}
      <Section title="Shop by brand" action={<Link href="/brands" className="text-sm text-cc-muted hover:text-cc-fg">All brands ›</Link>}>
        <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pb-1">
          {brands.map(({ b, models }) => (
            <Link key={b.slug} href={`/brands/${b.slug}`} className="group flex w-36 shrink-0 flex-col items-center rounded-2xl border border-cc-border bg-white px-3 pb-4 pt-5 text-center hover:border-cc-fg/25 sm:w-40">
              <WatchImage src={brandCard(b.slug) ?? models.map((m) => photo(m)).find(Boolean)} alt="" sizes="80px" className="h-20 w-20 rounded-full" />
              <p className="mt-3 text-sm font-medium">{b.name}</p>
              <p className="text-xs text-cc-muted">{models.length} reference{models.length === 1 ? "" : "s"}</p>
            </Link>
          ))}
        </div>
      </Section>

      {/* Market pulse */}
      <section className="bg-cc-ink text-white">
        <div className="mx-auto max-w-[1320px] px-5 py-14 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-[28px]">Market pulse</h2>
              <p className="mt-1 text-sm text-white/60">{ix.constituents.length} references · data as of {market.asOf}</p>
            </div>
            <Link href="/market" className="text-sm text-white/70 hover:text-white">Full market report ›</Link>
          </div>
          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <div className="rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/10">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-medium tabular-nums">{ix.quote.last.toFixed(1)}</span>
                <span className="text-sm text-white/60">{ix.name}</span>
              </div>
              <div className="mt-3"><PriceChart series={ix.series} kind="index" height={260} defaultRange="ALL" /></div>
            </div>
            <div className="grid gap-4">
              {([["Biggest gains, 12 months", movers.up], ["Biggest drops, 12 months", movers.down]] as const).map(([label, list]) => (
                <div key={label} className="rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/10">
                  <p className="text-sm text-white/60">{label}</p>
                  <ul className="mt-2">
                    {list.length ? list.slice(0, 3).map((m) => (
                      <li key={m.model.ticker}>
                        <Link href={`/prices/${m.model.ticker}`} className="flex items-center gap-3 py-2 hover:text-emerald-200">
                          <WatchImage src={photo(m)} alt="" sizes="36px" className="h-9 w-9 shrink-0 rounded-md" />
                          <span className="min-w-0 flex-1 truncate text-sm">{m.brand.name} {m.model.name}</span>
                          <span className="text-sm tabular-nums text-white/70">{usd(m.quote.last)}</span>
                          <span className={`w-14 text-right text-sm tabular-nums ${m.quote.y1.pct >= 0 ? "text-emerald-300" : "text-red-300"}`}>{m.quote.y1.pct >= 0 ? "+" : ""}{m.quote.y1.pct.toFixed(1)}%</span>
                        </Link>
                      </li>
                    )) : <li className="py-2 text-sm text-white/50">Not enough data yet.</li>}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why */}
      <Section title="Buy and sell with the numbers on your side">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["M4 17l5-5 4 3 7-8", "Real market prices", "Every reference valued from live wholesale dealer prices, with a chart and a range."],
            ["M12 3v18M3 12h18", "Instant valuations", "Pick your watch, its condition and set, and see what it's worth in seconds. Then get a firm offer."],
            ["M5 12l4 4 10-10", "Offers within a day", "Sell outright, consign or trade. Fully insured shipping and payment by wire once verified."],
          ].map(([d, t, body]) => (
            <div key={t} className="rounded-2xl border border-cc-border bg-white p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cc-accent text-cc-primary"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg></span>
              <p className="mt-5 font-medium">{t}</p>
              <p className="mt-1.5 text-sm text-cc-muted">{body}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Sell band */}
      <section className="mx-auto max-w-[1320px] px-5">
        <div className="grid overflow-hidden rounded-2xl bg-cc-photo md:grid-cols-2">
          <div className="flex flex-col justify-center p-8 sm:p-12">
            <h2 className="text-3xl sm:text-4xl">What&apos;s your watch worth?</h2>
            <p className="mt-3 max-w-md text-cc-muted">Get an instant estimate from live dealer prices for the same reference, adjusted for condition and box and papers.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/value" className="rounded-full bg-cc-ink px-6 py-3 text-sm font-medium text-white hover:bg-cc-primary">Value my watch</Link>
              <Link href="/sell" className="rounded-full border border-cc-fg/15 bg-white px-6 py-3 text-sm font-medium hover:border-cc-fg/30">Sell or consign</Link>
            </div>
          </div>
          <div className="relative min-h-72">
            <Image src={img("hero-5711.jpg")} alt="Patek Philippe Nautilus" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>
      </section>

      {/* Guides */}
      <Section title="From the journal" action={<Link href="/guides" className="text-sm text-cc-muted hover:text-cc-fg">All guides ›</Link>}>
        <div className="grid gap-4 md:grid-cols-3">
          {GUIDES.map((g) => (
            <Link key={g.slug} href={`/guides/${g.slug}`} className="group block rounded-2xl border border-cc-border bg-white p-6 hover:border-cc-fg/25">
              <p className="text-xs text-cc-muted">{g.minutes} min read</p>
              <p className="mt-1 font-medium group-hover:underline">{g.title}</p>
              <p className="mt-1 line-clamp-2 text-sm text-cc-muted">{g.dek}</p>
            </Link>
          ))}
        </div>
      </Section>

      {/* FAQ */}
      <section className="border-t border-cc-border">
        <div className="mx-auto grid max-w-[1320px] gap-8 px-5 py-14 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div>
            <h2 className="text-2xl sm:text-[28px]">Questions</h2>
            <p className="mt-2 text-sm text-cc-muted">How prices, valuations and selling work.</p>
            <Link href="/faq" className="mt-4 inline-block text-sm text-cc-muted hover:text-cc-fg">All FAQs ›</Link>
          </div>
          <div className="divide-y divide-cc-border border-y border-cc-border">
            {FAQ.slice(0, 5).map(([q, a]) => (
              <details key={q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4">{q}<span className="text-cc-muted transition group-open:rotate-45">+</span></summary>
                <p className="mt-2 text-sm text-cc-muted">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
