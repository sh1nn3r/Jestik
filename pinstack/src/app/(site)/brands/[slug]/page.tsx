import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PriceChart from "@/components/PriceChart";
import { Change, Kicker, PriceCard } from "@/components/site/bits";
import { BRANDS } from "@/lib/catalog";
import { usd } from "@/lib/format";
import { brandBanner, getProductImages } from "@/lib/media";
import { getPublicMarket } from "@/lib/public";

export async function generateStaticParams() {
  return BRANDS.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps<"/brands/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const b = BRANDS.find((x) => x.slug === slug);
  return b ? { title: `${b.name} watch prices`, description: `Current market prices, price history and index for every ${b.name} reference we track.` } : { title: "Not found" };
}

export default async function BrandPage({ params }: PageProps<"/brands/[slug]">) {
  const { slug } = await params;
  const [market, images] = await Promise.all([getPublicMarket(), getProductImages()]);
  const brand = market.brands.find((b) => b.slug === slug);
  const models = market.models.filter((m) => m.brand.slug === slug && m.quote.last > 0).sort((a, b) => (b.dealer?.n ?? 0) - (a.dealer?.n ?? 0));
  if (!brand || !models.length) notFound();
  const index = market.indexes.find((i) => i.brand?.slug === slug);
  const prices = models.map((m) => m.quote.last);
  const sales = models.reduce((n, m) => n + (m.dealer?.n ?? 0), 0);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-cc-ink">
        {brandBanner(slug) && <Image src={brandBanner(slug)!} alt="" fill priority sizes="100vw" className="-z-10 object-cover" />}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/45 to-black/20" />
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-28 text-white sm:pt-40">
          <nav className="text-sm text-white/70"><Link href="/brands" className="hover:text-white">Brands</Link> / {brand.name}</nav>
          <h1 className="mt-3 text-5xl sm:text-6xl">{brand.name}</h1>
          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
            {[
              ["References", String(models.length)],
              ["Price range", `${usd(Math.min(...prices))} – ${usd(Math.max(...prices))}`],
              ["Dealer prices, 30 days", sales.toLocaleString("en-US")],
              ...(index ? [["Index, 1 year", `${index.quote.y1.pct >= 0 ? "+" : ""}${index.quote.y1.pct.toFixed(1)}%`]] : []),
            ].map(([l, v]) => (
              <div key={l}>
                <dt className="text-xs uppercase tracking-wider text-white/60">{l}</dt>
                <dd className="mt-1 font-display text-2xl">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {index && index.constituents.length > 1 && (
        <section className="mx-auto max-w-7xl px-5 pt-14">
          <div className="rounded-2xl border border-cc-border bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-medium">{index.name} <span className="font-mono text-xs text-cc-muted">{index.symbol}</span></p>
              <p className="text-sm text-cc-muted">30 days <Change value={index.quote.m1.pct} /> · 1 year <Change value={index.quote.y1.pct} /></p>
            </div>
            <div className="mt-4"><PriceChart series={index.series} kind="index" height={280} theme="light" defaultRange="ALL" /></div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-5 py-14">
        <Kicker>All references</Kicker>
        <h2 className="mt-2 text-3xl">{brand.name} prices</h2>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
          {models.map((m) => <PriceCard key={m.model.ticker} m={m} image={images[m.model.ticker]?.[0]} />)}
        </div>
      </section>
    </>
  );
}
