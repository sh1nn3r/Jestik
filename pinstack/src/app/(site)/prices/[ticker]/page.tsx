import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PriceChart from "@/components/PriceChart";
import { Change, PriceCard, btn, btnGhost } from "@/components/site/bits";
import { CATALOG, storeUrl } from "@/lib/catalog";
import { usd } from "@/lib/format";
import { getPublicMarket, spreadFor } from "@/lib/public";

export async function generateStaticParams() {
  return CATALOG.map((m) => ({ ticker: m.ticker }));
}

async function load(ticker: string) {
  const market = await getPublicMarket();
  const view = market.models.find((m) => m.model.ticker === ticker.toUpperCase());
  return { market, view };
}

export async function generateMetadata({ params }: PageProps<"/prices/[ticker]">): Promise<Metadata> {
  const { view } = await load((await params).ticker);
  if (!view) return { title: "Not found" };
  return {
    title: `${view.brand.name} ${view.model.reference} price`,
    description: `${view.brand.name} ${view.model.name} (${view.model.reference}) is worth about ${usd(view.quote.last)} today. Price history, recent sales and a free valuation.`,
  };
}

export default async function PricePage({ params }: PageProps<"/prices/[ticker]">) {
  const { market, view } = await load((await params).ticker);
  if (!view || view.quote.last <= 0) notFound();
  const { model, brand, quote } = view;
  const s = spreadFor(view);
  const recent = [...view.sales].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const related = market.models.filter((m) => m.brand.slug === brand.slug && m.model.ticker !== model.ticker && m.quote.last > 0).slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <nav className="text-sm text-cc-muted">
        <Link href="/prices" className="hover:text-cc-fg">Prices</Link> / <span>{brand.name}</span>
      </nav>
      <div className="mt-4 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <p className="text-sm text-cc-muted">{brand.name} · <span className="font-mono">{model.reference}</span></p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-semibold tracking-tight">{model.name}</h1>
          <div className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="text-4xl font-semibold tabular-nums">{usd(quote.last)}</span>
            <Change value={quote.m1.pct} className="text-base" /> <span className="text-sm text-cc-muted">30 days</span>
            <Change value={quote.y1.pct} className="text-base" /> <span className="text-sm text-cc-muted">1 year</span>
          </div>
          <p className="mt-1 text-sm text-cc-muted">Typical range {usd(quote.last * (1 - s))} – {usd(quote.last * (1 + s))} · as of {market.asOf}</p>
          <div className="mt-6 rounded-2xl border border-cc-border bg-white p-4">
            <PriceChart series={view.series} sales={view.sales} kind="usd" height={340} theme="light" />
          </div>
        </div>
        <aside className="space-y-4">
          <div className="rounded-2xl border border-cc-border bg-white p-5">
            <p className="font-medium">Own one?</p>
            <p className="mt-1 text-sm text-cc-muted">Get an estimate adjusted for condition and box and papers, then a firm offer.</p>
            <Link href={`/value?ref=${model.ticker}`} className={`${btn} mt-4 w-full`}>Value my {model.reference}</Link>
          </div>
          <div className="rounded-2xl border border-cc-border bg-white p-5">
            <p className="font-medium">Looking to buy?</p>
            <p className="mt-1 text-sm text-cc-muted">See what&apos;s available at Chrono Candy.</p>
            <a href={storeUrl(model)} className={`${btnGhost} mt-4 w-full`}>Shop this watch ↗</a>
          </div>
          <dl className="rounded-2xl border border-cc-border bg-white p-5 grid grid-cols-2 gap-y-3 text-sm">
            <dt className="text-cc-muted">52-week high</dt><dd className="text-right tabular-nums">{usd(quote.high52)}</dd>
            <dt className="text-cc-muted">52-week low</dt><dd className="text-right tabular-nums">{usd(quote.low52)}</dd>
            <dt className="text-cc-muted">Sales, 90 days</dt><dd className="text-right tabular-nums">{view.sales90d}</dd>
            <dt className="text-cc-muted">Year to date</dt><dd className="text-right"><Change value={quote.ytd.pct} /></dd>
          </dl>
        </aside>
      </div>

      {recent.length > 0 && (
        <section className="mt-12">
          <h2 className="text-lg font-semibold">Recent sales</h2>
          <ul className="mt-3 divide-y divide-cc-border rounded-2xl border border-cc-border bg-white">
            {recent.map((r, i) => (
              <li key={i} className="flex justify-between px-4 py-3 text-sm">
                <span className="text-cc-muted">{r.date}</span>
                <span className="tabular-nums font-medium">{usd(r.price)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-lg font-semibold">More from {brand.name}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((m) => <PriceCard key={m.model.ticker} m={m} />)}
          </div>
        </section>
      )}
    </div>
  );
}
