import type { Metadata } from "next";
import Link from "next/link";
import { Change, Kicker, WatchImage } from "@/components/site/bits";
import { brandCard, getProductImages } from "@/lib/media";
import { getPublicMarket } from "@/lib/public";

export const metadata: Metadata = { title: "Watch brands", description: "Price indexes and every tracked reference for Rolex, Patek Philippe, Audemars Piguet, Omega and more." };

export default async function BrandsPage() {
  const [market, images] = await Promise.all([getPublicMarket(), getProductImages()]);
  const priced = market.models.filter((m) => m.quote.last > 0);
  const brands = market.brands
    .map((b) => ({ b, models: priced.filter((m) => m.brand.slug === b.slug), index: market.indexes.find((i) => i.brand?.slug === b.slug) }))
    .filter((x) => x.models.length)
    .sort((a, b) => b.models.length - a.models.length);
  return (
    <div className="mx-auto max-w-7xl px-5 py-14">
      <Kicker>Brands</Kicker>
      <h1 className="mt-2 text-4xl sm:text-5xl">The houses we track</h1>
      <p className="mt-4 max-w-2xl text-cc-muted">Each brand has its own price index, built from the daily moves of every reference we follow.</p>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {brands.map(({ b, models, index }) => (
          <Link key={b.slug} href={`/brands/${b.slug}`} className="group overflow-hidden rounded-3xl border border-cc-border bg-white">
            <div className="relative">
              <WatchImage src={brandCard(b.slug) ?? models.map((m) => images[m.model.ticker]?.[0]).find(Boolean)} alt={b.name} sizes="(min-width:1024px) 33vw, 50vw" className="aspect-[16/11]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <p className="absolute bottom-4 left-5 font-display text-3xl text-white">{b.name}</p>
            </div>
            <div className="flex items-center justify-between p-5 text-sm">
              <span className="text-cc-muted">{models.length} reference{models.length === 1 ? "" : "s"}</span>
              {index && (
                <span className="flex items-center gap-3">
                  <span className="font-mono text-xs text-cc-muted">{index.symbol}</span>
                  <span className="tabular-nums">{index.quote.last.toFixed(1)}</span>
                  <Change value={index.quote.y1.pct} />
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
