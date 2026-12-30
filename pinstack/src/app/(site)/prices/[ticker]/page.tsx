import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PriceChart from "@/components/PriceChart";
import AlertForm from "@/components/site/AlertForm";
import Gallery from "@/components/site/Gallery";
import SaveButton from "@/components/site/SaveButton";
import { Change, Kicker, PriceCard, btn, btnGhost } from "@/components/site/bits";
import { CATALOG, DIAL, storeUrl } from "@/lib/catalog";
import { PAIRS } from "@/lib/content";
import { usd } from "@/lib/format";
import { getProductImages } from "@/lib/media";
import { getPublicMarket, spreadFor } from "@/lib/public";

export async function generateStaticParams() {
  return CATALOG.map((m) => ({ ticker: m.ticker }));
}

async function load(ticker: string) {
  const [market, images] = await Promise.all([getPublicMarket(), getProductImages()]);
  const view = market.models.find((m) => m.model.ticker === ticker.toUpperCase());
  return { market, images, view };
}

export async function generateMetadata({ params }: PageProps<"/prices/[ticker]">): Promise<Metadata> {
  const { view, images } = await load((await params).ticker);
  if (!view) return { title: "Not found" };
  const title = `${view.brand.name} ${view.model.name} (${view.model.reference}) price`;
  const description = `${view.brand.name} ${view.model.reference} is worth about ${usd(view.quote.last)} today. Price history, recent sales and a free valuation.`;
  const image = images[view.model.ticker]?.[0];
  return { title, description, openGraph: { title, description, images: image ? [image] : undefined } };
}

export default async function PricePage({ params }: PageProps<"/prices/[ticker]">) {
  const { market, images, view } = await load((await params).ticker);
  if (!view || view.quote.last <= 0) notFound();
  const { model, brand, quote } = view;
  const s = spreadFor(view);
  const photos = images[model.ticker] ?? [];
  const recent = [...view.sales].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
  const priced = market.models.filter((m) => m.quote.last > 0 && m.model.ticker !== model.ticker);
  const related = [...priced.filter((m) => m.model.family === model.family), ...priced.filter((m) => m.brand.slug === brand.slug && m.model.family !== model.family)].slice(0, 4);
  const pair = PAIRS.find((p) => p.a === model.ticker || p.b === model.ticker);
  const compareWith = pair ? (pair.a === model.ticker ? pair.b : pair.a) : related[0]?.model.ticker;
  const label = `${brand.name} ${model.name}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: label,
    brand: { "@type": "Brand", name: brand.name },
    mpn: model.reference,
    image: photos.slice(0, 3),
    offers: { "@type": "AggregateOffer", priceCurrency: "USD", lowPrice: Math.round(quote.last * (1 - s)), highPrice: Math.round(quote.last * (1 + s)), offerCount: Math.max(1, view.sales.length) },
  };

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 sm:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-sm text-cc-muted">
        <Link href="/prices" className="hover:text-cc-fg">Prices</Link> <span className="mx-1">/</span>
        <Link href={`/brands/${brand.slug}`} className="hover:text-cc-fg">{brand.name}</Link> <span className="mx-1">/</span>
        <span className="text-cc-fg">{model.reference.split(".")[0]}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <Gallery images={photos} alt={label} />
        <div>
          <Kicker>{brand.name} · {model.family}</Kicker>
          <h1 className="mt-2 text-4xl sm:text-5xl">{model.name}</h1>
          <p className="mt-2 font-mono text-sm text-cc-muted">Ref. {model.reference}</p>

          <div className="mt-8 rounded-2xl border border-cc-border bg-white p-6">
            <p className="text-sm text-cc-muted">Market value today</p>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="font-display text-5xl tabular-nums">{usd(quote.last)}</span>
              <span className="text-sm"><Change value={quote.y1.pct} /> <span className="text-cc-muted">1 year</span></span>
            </div>
            <p className="mt-2 text-sm text-cc-muted">Typical range {usd(quote.last * (1 - s))} – {usd(quote.last * (1 + s))}</p>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["30 days", <Change key="m" value={quote.m1.pct} />],
                ["Year to date", <Change key="y" value={quote.ytd.pct} />],
                ["52-wk high", usd(quote.high52)],
                ["52-wk low", usd(quote.low52)],
              ].map(([l, v]) => (
                <div key={String(l)} className="rounded-2xl bg-cc-secondary/60 px-3 py-2.5">
                  <p className="text-[11px] uppercase tracking-wider text-cc-muted">{l}</p>
                  <p className="mt-0.5 text-sm font-medium tabular-nums">{v}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/value?ref=${model.ticker}`} className={btn}>Value mine</Link>
              <a href={storeUrl(model)} className={btnGhost}>Buy at Chrono Candy ↗</a>
              <SaveButton ticker={model.ticker} />
            </div>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-cc-border bg-white p-5">
              <p className="font-medium">Price alert</p>
              <p className="mb-4 mt-1 text-sm text-cc-muted">We&apos;ll email you when it crosses your number.</p>
              <AlertForm ticker={model.ticker} label={label} price={quote.last} />
            </div>
            <div className="rounded-2xl bg-cc-primary p-5 text-white">
              <p className="font-medium">Selling one?</p>
              <p className="mt-1 text-sm text-white/70">Get a firm offer to buy, consign or trade, based on today&apos;s value.</p>
              <Link href={`/sell?ref=${model.ticker}`} className="mt-5 inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-medium text-cc-primary hover:bg-cc-accent">Request an offer</Link>
              {compareWith && (
                <Link href={`/compare?a=${model.ticker}&b=${compareWith}`} className="mt-3 block text-sm text-white/80 underline-offset-4 hover:underline">Compare with a similar watch →</Link>
              )}
            </div>
          </div>
        </div>
      </div>

      <section className="mt-14 rounded-2xl border border-cc-border bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl">Price history</h2>
          <p className="text-sm text-cc-muted">Dots mark completed sales · as of {market.asOf}</p>
        </div>
        <div className="mt-4"><PriceChart series={view.series} sales={view.sales} kind="usd" height={360} theme="light" defaultRange="ALL" /></div>
      </section>

      {recent.length > 0 && (
        <section className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <h2 className="text-2xl">Recent sales</h2>
            <ul className="mt-4 divide-y divide-cc-border rounded-2xl border border-cc-border bg-white">
              {recent.map((r, i) => (
                <li key={i} className="flex justify-between px-5 py-3 text-sm">
                  <span className="text-cc-muted">{new Date(`${r.date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}</span>
                  <span className="font-medium tabular-nums">{usd(r.price)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-2xl">About this price</h2>
            <div className="mt-4 space-y-3 text-sm text-cc-muted">
              {view.dealer ? (
                <p>Based on {view.dealer.n} dealer prices for the {model.reference}{DIAL[model.ticker] ? ` with a ${DIAL[model.ticker]} dial` : ""} in the last 30 days, ranging from {usd(view.dealer.low)} to {usd(view.dealer.high)}. The chart&apos;s history comes from {view.sales.length} completed sale{view.sales.length === 1 ? "" : "s"}.</p>
              ) : (
                <p>The value is a weighted average of completed sales of the {model.reference}, with recent sales counting most. It has {view.sales.length} recorded sale{view.sales.length === 1 ? "" : "s"}{view.sales90d ? `, ${view.sales90d} in the last 90 days` : ""}.</p>
              )}
              <p>Condition, box and papers, service history and polishing move the price of an individual watch. Use the valuation tool to adjust for yours.</p>
              <p><Link href="/about" className="text-cc-primary hover:underline">How we price watches →</Link></p>
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="text-2xl">Similar watches</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
            {related.map((m) => <PriceCard key={m.model.ticker} m={m} image={images[m.model.ticker]?.[0]} />)}
          </div>
        </section>
      )}
    </div>
  );
}
