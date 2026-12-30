import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PriceChart from "@/components/PriceChart";
import ModelTable from "@/components/ModelTable";
import { Card, Crumbs, Pct, PctPill, Stat } from "@/components/ui";
import { CATALOG, storeUrl } from "@/lib/catalog";
import { bandwidthFor } from "@/lib/pricing";
import { getPublicModel as getModel } from "@/lib/public";
import { usd } from "@/lib/format";

export async function generateStaticParams() {
  return CATALOG.map((m) => ({ ticker: m.ticker }));
}

export async function generateMetadata({ params }: PageProps<"/terminal/watch/[ticker]">): Promise<Metadata> {
  const { ticker } = await params;
  const { view } = await getModel(ticker);
  if (!view) return { title: "Watch not found" };
  return {
    title: `${view.model.ticker} · ${view.brand.name} ${view.model.name}`,
    description: `${view.brand.name} ${view.model.reference} market value ${usd(view.quote.last)} and price history.`,
  };
}

export default async function WatchPage({ params }: PageProps<"/terminal/watch/[ticker]">) {
  const { ticker } = await params;
  const { market, view } = await getModel(ticker);
  if (!view) notFound();
  const { model, brand, quote: q } = view;
  const lastSale = view.sales[view.sales.length - 1];
  const peers = market.models.filter((m) => m.brand.slug === brand.slug && m.model.ticker !== model.ticker);

  return (
    <div className="space-y-6">
      <Crumbs
        items={[
          { href: "/terminal", label: "Markets" },
          { href: `/terminal/brands/${brand.slug}`, label: brand.name },
          { label: model.ticker },
        ]}
      />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-gold">{model.ticker}</span>
            <PctPill value={q.d1.pct} />
          </div>
          <h1 className="text-2xl font-semibold mt-1">
            {brand.name} {model.name}
          </h1>
          <p className="text-sm text-zinc-500">
            {model.family} · Ref. {model.reference}
          </p>
        </div>
        <a
          href={storeUrl(model)}
          className="rounded-lg bg-gold px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:brightness-110"
        >
          {model.storeHandle ? "View on Chrono Candy ↗" : "Search Chrono Candy ↗"}
        </a>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <Card>
          <PriceChart series={view.series} retailSeries={view.retailSeries} sales={view.sales} kind="usd" />
        </Card>
        <div className="grid grid-cols-2 gap-3 content-start">
          <Stat label="Market Value">{usd(q.last)}</Stat>
          <Stat label="Retail (MSRP)">{q.retail === null ? <span className="text-zinc-500">—</span> : usd(q.retail)}</Stat>
          <Stat label="Premium to Retail"><Pct value={q.premiumPct} /></Stat>
          <Stat label="1 Day"><Pct value={q.d1.pct} /></Stat>
          <Stat label="1 Month"><Pct value={q.m1.pct} /></Stat>
          <Stat label="1 Year"><Pct value={q.y1.pct} /></Stat>
          <Stat label="52W High">{usd(q.high52)}</Stat>
          <Stat label="52W Low">{usd(q.low52)}</Stat>
          <Stat label="Sales · 90D">{view.sales90d}</Stat>
          <Stat label="Last Sale">{lastSale ? lastSale.date : "—"}</Stat>
          <p className="col-span-2 text-xs text-zinc-500 leading-relaxed">
            Value is a smoothed average of sale prices around each day, weighted over a ~
            {Math.round(bandwidthFor(view.sales))}-day window for this reference. <Link href="/terminal/methodology" className="underline hover:text-zinc-300">How it works</Link>
          </p>
        </div>
      </div>

      {peers.length > 0 && (
        <Card>
          <h2 className="text-sm uppercase tracking-wide text-zinc-500 mb-3">
            More in the <Link href={`/terminal/brands/${brand.slug}`} className="text-zinc-300 hover:underline">{brand.symbol} index</Link>
          </h2>
          <ModelTable models={peers} showBrand={false} />
        </Card>
      )}
    </div>
  );
}
