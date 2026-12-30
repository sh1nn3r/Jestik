import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PriceChart from "@/components/PriceChart";
import ModelTable from "@/components/ModelTable";
import { Card, Crumbs, Pct, Stat } from "@/components/ui";
import { BRANDS } from "@/lib/catalog";
import { getPublicBrand as getBrand } from "@/lib/public";
import { level } from "@/lib/format";

export async function generateStaticParams() {
  return BRANDS.map((b) => ({ brand: b.slug }));
}

export async function generateMetadata({ params }: PageProps<"/terminal/brands/[brand]">): Promise<Metadata> {
  const { brand } = await params;
  const { index } = await getBrand(brand);
  return { title: index ? `${index.name} (${index.symbol})` : "Brand not found" };
}

export default async function BrandPage({ params }: PageProps<"/terminal/brands/[brand]">) {
  const { brand } = await params;
  const { index, models } = await getBrand(brand);
  if (!index) notFound();
  const b = index.brand!;
  const q = index.quote;

  return (
    <div className="space-y-6">
      <Crumbs items={[{ href: "/terminal", label: "Markets" }, { label: b.name }]} />
      <div className="flex items-center gap-3">
        <span className="h-3 w-3 rounded-full" style={{ background: b.color }} />
        <h1 className="text-2xl font-semibold">{index.name}</h1>
        <span className="font-mono text-sm text-zinc-500">{index.symbol}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <Card>
          <PriceChart series={index.series} kind="index" />
        </Card>
        <div className="grid grid-cols-2 gap-3 content-start">
          <Stat label="Level">{level(q.last)}</Stat>
          <Stat label="1 Day"><Pct value={q.d1.pct} /></Stat>
          <Stat label="1 Week"><Pct value={q.w1.pct} /></Stat>
          <Stat label="1 Month"><Pct value={q.m1.pct} /></Stat>
          <Stat label="YTD"><Pct value={q.ytd.pct} /></Stat>
          <Stat label="1 Year"><Pct value={q.y1.pct} /></Stat>
          <Stat label="52W High">{level(q.high52)}</Stat>
          <Stat label="52W Low">{level(q.low52)}</Stat>
          <p className="col-span-2 text-xs text-zinc-500 leading-relaxed">
            Equal-weighted average of {models.length} {b.name} models, rebased to 1,000 on the first day all of them
            have a market value.
          </p>
        </div>
      </div>

      <Card>
        <h2 className="text-sm uppercase tracking-wide text-zinc-500 mb-3">Constituents</h2>
        <ModelTable models={models} showBrand={false} />
      </Card>
    </div>
  );
}
