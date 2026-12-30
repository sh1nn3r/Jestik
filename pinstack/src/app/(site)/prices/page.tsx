import type { Metadata } from "next";
import { Kicker } from "@/components/site/bits";
import PricesExplorer from "@/components/site/PricesExplorer";
import { getProductImages } from "@/lib/media";
import { getPublicMarket } from "@/lib/public";

export const metadata: Metadata = {
  title: "Watch prices",
  description: "Current market prices for Rolex, Patek Philippe, Audemars Piguet, Omega and more, with 30-day and 1-year changes.",
};

export default async function PricesPage() {
  const [market, images] = await Promise.all([getPublicMarket(), getProductImages()]);
  const priced = market.models.filter((m) => m.quote.last > 0);
  const rows = priced.map((m) => ({
    ticker: m.model.ticker,
    brand: m.brand.name,
    brandSlug: m.brand.slug,
    name: m.model.name,
    reference: m.model.reference,
    family: m.model.family,
    price: Math.round(m.quote.last),
    m1: m.quote.m1.pct,
    y1: m.quote.y1.pct,
    sales: m.dealer?.n ?? m.sales.length,
    image: images[m.model.ticker]?.[0] ?? null,
  }));
  const brands = market.brands.filter((b) => priced.some((m) => m.brand.slug === b.slug)).map((b) => ({ slug: b.slug, name: b.name }));
  return (
    <div className="mx-auto max-w-7xl px-5 py-14">
      <Kicker>Updated {market.asOf}</Kicker>
      <h1 className="mt-2 text-4xl sm:text-5xl">Watch prices</h1>
      <p className="mt-4 max-w-2xl text-cc-muted">Every reference we track, valued from live wholesale dealer prices. Filter by brand or budget, or sort by what&apos;s moving.</p>
      <div className="mt-8"><PricesExplorer rows={rows} brands={brands} /></div>
    </div>
  );
}
