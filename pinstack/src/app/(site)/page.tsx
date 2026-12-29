import Image from "next/image";
import Link from "next/link";
import PriceChart from "@/components/PriceChart";
import Search from "@/components/site/Search";
import { Change, Kicker, PriceCard, Section, WatchImage, btnLight } from "@/components/site/bits";
import { FAQ, GUIDES, PAIRS } from "@/lib/content";
import { usd } from "@/lib/format";
import { brandCard, getProductImages, img } from "@/lib/media";
import { getPublicMarket, searchIndex, topMovers } from "@/lib/public";

export default async function Home() {
  const [market, images] = await Promise.all([getPublicMarket(), getProductImages()]);
  const items = searchIndex(market, images);
  const priced = market.models.filter((m) => m.quote.last > 0);
  const traded = [...priced].sort((a, b) => b.sales.length - a.sales.length);
  const movers = topMovers(priced, "y1", 4);
  const ix = market.composite;
  const totalSales = priced.reduce((n, m) => n + m.sales.length, 0);
  const firstYear = priced.flatMap((m) => m.sales.map((s) => s.date)).sort()[0]?.slice(0, 4);
  const brands = market.brands
    .map((b) => ({ b, count: priced.filter((m) => m.brand.slug === b.slug).length, index: market.indexes.find((i) => i.brand?.slug === b.slug) }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count);
  const bySym = new Map(priced.map((m) => [m.model.ticker, m]));
  const pairs = PAIRS.filter((p) => bySym.has(p.a) && bySym.has(p.b)).slice(0, 3);
  const popular = traded.slice(0, 5);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-10 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:pb-24">
          <div className="rise relative z-10">
            <Kicker>The price guide for luxury watches</Kicker>
            <h1 className="mt-4 text-5xl leading-[1.02] sm:text-6xl lg:text-7xl">
              What&apos;s your watch <em className="text-cc-primary">really</em> worth?
            </h1>
            <p className="mt-6 max-w-xl text-lg text-cc-muted">
              Live prices from completed sales, instant valuations and monthly market reports for Rolex, Patek Philippe, Audemars Piguet and more.
            </p>
            <div className="mt-8 max-w-xl">
              <Search items={items} target="value" size="lg" placeholder="Enter your reference or model" />
              <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                <span className="text-cc-muted">Popular:</span>
                {popular.map((m) => (
                  <Link key={m.model.ticker} href={`/value?ref=${m.model.ticker}`} className="rounded-full border border-cc-border bg-white px-3 py-1 hover:border-cc-primary/40">
                    {m.model.reference.split(".")[0]}
                  </Link>
                ))}
              </div>
            </div>
            <dl className="mt-12 grid max-w-xl grid-cols-3 gap-6 border-t border-cc-border pt-6">
              {[
                [priced.length, "references tracked"],
                [totalSales, "completed sales"],
                [firstYear ? `${firstYear}` : "—", "data since"],
              ].map(([v, l]) => (
                <div key={String(l)}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="font-display text-3xl text-cc-fg">{v}</dd>
                  <dd className="mt-1 text-xs uppercase tracking-wider text-cc-muted">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-2xl shadow-cc-primary/20 sm:aspect-[5/5] lg:aspect-[4/5]">
              <Image src={img("hero-travertine.jpg")} alt="Patek Philippe Nautilus on travertine" fill priority sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
            </div>
            <div className="absolute -bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:w-80 rounded-2xl border border-cc-border bg-white/95 p-5 shadow-xl backdrop-blur">
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-wider text-cc-muted">{ix.name}</p>
                <span className="flex items-center gap-1.5 text-[11px] text-cc-muted"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Live</span>
              </div>
              <div className="mt-1 flex items-baseline gap-3">
                <span className="font-display text-4xl">{ix.quote.last.toFixed(1)}</span>
                <Change value={ix.quote.y1.pct} className="text-sm" />
              </div>
              <p className="mt-1 text-xs text-cc-muted">1-year change · {ix.constituents.length} references</p>
            </div>
          </div>
        </div>
      </section>

      {/* Ticker */}
      <div className="border-y border-cc-border bg-white">
        <div className="no-scrollbar overflow-hidden">
          <div className="tape flex w-max py-3">
            {[0, 1].map((k) => (
              <div key={k} className="flex" aria-hidden={k === 1}>
                {traded.slice(0, 24).map((m) => (
                  <Link key={m.model.ticker} href={`/prices/${m.model.ticker}`} className="flex items-center gap-2.5 px-5 text-sm whitespace-nowrap hover:text-cc-primary">
                    <span className="text-cc-muted">{m.brand.name}</span>
                    <span className="font-medium">{m.model.reference.split(".")[0]}</span>
                    <span className="tabular-nums">{usd(m.quote.last)}</span>
                    <Change value={m.quote.y1.pct} className="text-xs" />
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Brands */}
      <Section kicker="Browse by brand" title="The houses we track" action={<Link href="/brands" className="text-sm font-medium text-cc-primary hover:underline">All brands →</Link>}>
        <div className="no-scrollbar -mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-2">
          {brands.map(({ b, count, index }) => (
            <Link key={b.slug} href={`/brands/${b.slug}`} className="group relative w-56 shrink-0 snap-start overflow-hidden rounded-2xl sm:w-64">
              <WatchImage src={brandCard(b.slug) ?? priced.filter((m) => m.brand.slug === b.slug).map((m) => images[m.model.ticker]?.[0]).find(Boolean)} alt={b.name} sizes="256px" className="aspect-[4/5]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <p className="font-display text-2xl">{b.name}</p>
                <p className="mt-1 flex items-center justify-between text-sm text-white/80">
                  <span>{count} reference{count === 1 ? "" : "s"}</span>
                  {index && <span className="tabular-nums">{index.quote.last.toFixed(0)}</span>}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </Section>

      {/* Most traded */}
      <Section kicker="Most traded" title="Prices right now" intro="The references changing hands most often, valued from their latest completed sales." action={<Link href="/prices" className="text-sm font-medium text-cc-primary hover:underline">All {priced.length} prices →</Link>} className="!pt-0">
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {traded.slice(0, 8).map((m) => <PriceCard key={m.model.ticker} m={m} image={images[m.model.ticker]?.[0]} />)}
        </div>
      </Section>

      {/* Valuation band */}
      <section className="bg-cc-primary text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2">
          <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem]">
            <Image src={img("hero-5711.jpg")} alt="Patek Philippe Nautilus 5711" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <div>
            <Kicker className="!text-white/50">Free valuation</Kicker>
            <h2 className="mt-3 text-4xl sm:text-5xl">A real number in under a minute.</h2>
            <ol className="mt-8 space-y-6">
              {[
                ["Tell us the watch", "Pick the reference, its condition and what comes with it."],
                ["See today’s value", "An estimate and range from completed sales of the same reference."],
                ["Get a firm offer", "Send photos for an offer to buy, consign or trade. No obligation."],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 font-display">{i + 1}</span>
                  <div>
                    <p className="font-medium">{t}</p>
                    <p className="mt-1 text-sm text-white/65">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/value" className={btnLight}>Value my watch</Link>
              <Link href="/sell" className="inline-flex items-center rounded-full border border-white/25 px-6 py-3 text-sm font-medium hover:bg-white/10">Sell or consign</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Market report */}
      <Section kicker="Market report" title="Where prices are heading" action={<Link href="/market" className="text-sm font-medium text-cc-primary hover:underline">Read the full report →</Link>}>
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="rounded-3xl border border-cc-border bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-medium">{ix.name}</p>
              <p className="text-sm text-cc-muted">30 days <Change value={ix.quote.m1.pct} /> · 1 year <Change value={ix.quote.y1.pct} /></p>
            </div>
            <div className="mt-4"><PriceChart series={ix.series} kind="index" height={280} theme="light" defaultRange="ALL" /></div>
          </div>
          <div className="grid gap-4">
            {([["Strongest, 12 months", movers.up], ["Weakest, 12 months", movers.down]] as const).map(([label, list]) => (
              <div key={label} className="rounded-3xl border border-cc-border bg-white p-5">
                <p className="text-sm font-medium text-cc-muted">{label}</p>
                <ul className="mt-2 divide-y divide-cc-border">
                  {list.length ? list.slice(0, 3).map((m) => (
                    <li key={m.model.ticker}>
                      <Link href={`/prices/${m.model.ticker}`} className="flex items-center gap-3 py-2.5 hover:text-cc-primary">
                        <WatchImage src={images[m.model.ticker]?.[0]} alt="" sizes="40px" className="h-10 w-10 shrink-0 rounded-lg" />
                        <span className="min-w-0 flex-1 truncate text-sm">{m.brand.name} {m.model.name}</span>
                        <Change value={m.quote.y1.pct} className="text-sm" />
                      </Link>
                    </li>
                  )) : <li className="py-3 text-sm text-cc-muted">Not enough data yet.</li>}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Head to head */}
      {pairs.length > 0 && (
        <Section kicker="Head to head" title="Compare the classics" action={<Link href="/compare" className="text-sm font-medium text-cc-primary hover:underline">Compare any two →</Link>} className="!pt-0">
          <div className="grid gap-5 md:grid-cols-3">
            {pairs.map((p) => {
              const a = bySym.get(p.a)!, b = bySym.get(p.b)!;
              return (
                <Link key={p.a + p.b} href={`/compare?a=${p.a}&b=${p.b}`} className="group overflow-hidden rounded-2xl border border-cc-border bg-white">
                  <WatchImage src={img(p.image)} alt={p.title} sizes="(min-width:768px) 33vw, 100vw" className="aspect-[16/10]" />
                  <div className="p-5">
                    <p className="font-display text-xl group-hover:text-cc-primary">{p.title}</p>
                    <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                      {[a, b].map((m) => (
                        <div key={m.model.ticker}>
                          <p className="font-mono text-xs text-cc-muted">{m.model.reference.split(".")[0]}</p>
                          <p className="font-medium tabular-nums">{usd(m.quote.last)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </Section>
      )}

      {/* Guides */}
      <section className="bg-cc-secondary/60">
        <Section kicker="Buyer’s guides" title="Buy and sell with confidence" action={<Link href="/guides" className="text-sm font-medium text-cc-primary hover:underline">All guides →</Link>}>
          <div className="grid gap-5 md:grid-cols-3">
            {GUIDES.map((g) => (
              <Link key={g.slug} href={`/guides/${g.slug}`} className="group overflow-hidden rounded-2xl bg-white">
                <WatchImage src={img(g.image)} alt="" sizes="(min-width:768px) 33vw, 100vw" className="aspect-[4/3]" />
                <div className="p-5">
                  <p className="text-xs uppercase tracking-wider text-cc-muted">{g.minutes} min read</p>
                  <p className="mt-2 font-display text-xl group-hover:text-cc-primary">{g.title}</p>
                  <p className="mt-2 line-clamp-2 text-sm text-cc-muted">{g.dek}</p>
                </div>
              </Link>
            ))}
          </div>
        </Section>
      </section>

      {/* FAQ */}
      <Section kicker="Questions" title="How it works" className="max-w-4xl">
        <div className="divide-y divide-cc-border rounded-3xl border border-cc-border bg-white">
          {FAQ.slice(0, 5).map(([q, a]) => (
            <details key={q} className="group px-6 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                {q}
                <span className="text-xl text-cc-muted transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-cc-muted">{a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-center text-sm"><Link href="/faq" className="text-cc-primary hover:underline">More questions →</Link></p>
      </Section>

      {/* Closing CTA */}
      <section className="relative isolate overflow-hidden">
        <Image src={img("hero-ap.jpg")} alt="" fill sizes="100vw" className="-z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/55 to-black/20" />
        <div className="mx-auto max-w-7xl px-5 py-24 text-white sm:py-32">
          <h2 className="max-w-2xl text-4xl sm:text-5xl">Ready to sell, consign or trade?</h2>
          <p className="mt-4 max-w-xl text-white/75">Offers backed by real sales data, paid quickly once the watch is verified.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/sell" className={btnLight}>Start selling</Link>
            <Link href="/value" className="inline-flex items-center rounded-full border border-white/30 px-6 py-3 text-sm font-medium hover:bg-white/10">Get a valuation first</Link>
          </div>
        </div>
      </section>
    </>
  );
}
