import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import CompareChart from "@/components/site/CompareChart";
import ComparePicker from "@/components/site/ComparePicker";
import { Change, Kicker, WatchImage } from "@/components/site/bits";
import { PAIRS } from "@/lib/content";
import { usd } from "@/lib/format";
import { getProductImages } from "@/lib/media";
import { getPublicMarket, spreadFor } from "@/lib/public";

export const metadata: Metadata = { title: "Compare watches", description: "Compare the price, performance and trading activity of any two watches side by side." };

async function Comparison({ searchParams }: { searchParams: PageProps<"/compare">["searchParams"] }) {
  const sp = await searchParams;
  const [market, images] = await Promise.all([getPublicMarket(), getProductImages()]);
  const priced = market.models.filter((m) => m.quote.last > 0);
  const by = new Map(priced.map((m) => [m.model.ticker, m]));
  const first = PAIRS.find((p) => by.has(p.a) && by.has(p.b));
  const pick = (v: unknown, fb: string) => (typeof v === "string" && by.has(v.toUpperCase()) ? v.toUpperCase() : fb);
  const A = by.get(pick(sp.a, first?.a ?? priced[0].model.ticker))!;
  const B = by.get(pick(sp.b, first?.b ?? priced[1].model.ticker))!;
  const options = priced.map((m) => ({ ticker: m.model.ticker, brand: m.brand.name, label: `${m.model.name} · ${m.model.reference.split(".")[0]}` }))
    .sort((x, y) => x.brand.localeCompare(y.brand) || x.label.localeCompare(y.label));

  const rows: [string, (m: typeof A) => React.ReactNode][] = [
    ["Market value", (m) => <span className="font-display text-2xl">{usd(m.quote.last)}</span>],
    ["Typical range", (m) => `${usd(m.quote.last * (1 - spreadFor(m)))} – ${usd(m.quote.last * (1 + spreadFor(m)))}`],
    ["30 days", (m) => <Change value={m.quote.m1.pct} />],
    ["1 year", (m) => <Change value={m.quote.y1.pct} />],
    ["52-week high", (m) => usd(m.quote.high52)],
    ["52-week low", (m) => usd(m.quote.low52)],
    ["Completed sales", (m) => m.sales.length],
    ["Sales, 90 days", (m) => m.sales90d],
  ];
  const colors: [string, string] = ["#163226", "#c08a2b"];

  return (
    <>
      <div className="mt-8"><ComparePicker options={options} a={A.model.ticker} b={B.model.ticker} /></div>
      <div className="mt-8 overflow-hidden rounded-2xl border border-cc-border bg-white">
        <div className="grid grid-cols-[minmax(0,0.8fr)_1fr_1fr] border-b border-cc-border">
          <div />
          {[A, B].map((m, i) => (
            <Link key={m.model.ticker} href={`/prices/${m.model.ticker}`} className="group border-l border-cc-border p-4 sm:p-6">
              <WatchImage src={images[m.model.ticker]?.[0]} alt={m.model.name} sizes="(min-width:640px) 30vw, 40vw" className="aspect-square rounded-2xl" />
              <p className="mt-4 flex items-center gap-2 text-xs uppercase tracking-wider text-cc-muted"><span className="h-2 w-2 rounded-full" style={{ background: colors[i] }} />{m.brand.name}</p>
              <p className="mt-1 font-medium group-hover:text-cc-primary">{m.model.name}</p>
              <p className="font-mono text-xs text-cc-muted">{m.model.reference}</p>
            </Link>
          ))}
        </div>
        {rows.map(([label, f]) => (
          <div key={label} className="grid grid-cols-[minmax(0,0.8fr)_1fr_1fr] border-b border-cc-border text-sm last:border-0">
            <div className="p-4 text-cc-muted sm:px-6">{label}</div>
            {[A, B].map((m) => <div key={m.model.ticker} className="border-l border-cc-border p-4 tabular-nums sm:px-6">{f(m)}</div>)}
          </div>
        ))}
      </div>
      <div className="mt-8 rounded-2xl border border-cc-border bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl">Relative performance</h2>
          <p className="text-sm text-cc-muted">Both rebased to 100 from their first common day</p>
        </div>
        <div className="mt-4"><CompareChart a={A.series} b={B.series} colors={colors} /></div>
      </div>
    </>
  );
}

export default async function ComparePage({ searchParams }: PageProps<"/compare">) {
  const [market, images] = await Promise.all([getPublicMarket(), getProductImages()]);
  const by = new Set(market.models.filter((m) => m.quote.last > 0).map((m) => m.model.ticker));
  const pairs = PAIRS.filter((p) => by.has(p.a) && by.has(p.b));
  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <Kicker>Compare</Kicker>
      <h1 className="mt-2 text-4xl sm:text-5xl">Two watches, side by side</h1>
      <p className="mt-4 max-w-2xl text-cc-muted">Price, range, performance and how often each trades. Pick any two references.</p>
      <Suspense fallback={<div className="mt-8 h-[40rem] animate-pulse rounded-2xl bg-cc-secondary" />}>
        <Comparison searchParams={searchParams} />
      </Suspense>
      {pairs.length > 0 && (
        <section className="mt-16">
          <h2 className="text-3xl">Popular match-ups</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pairs.map((p) => (
              <Link key={p.a + p.b} href={`/compare?a=${p.a}&b=${p.b}`} className="group overflow-hidden rounded-2xl border border-cc-border bg-white p-4">
                <div className="grid grid-cols-2 gap-2">
                  {[p.a, p.b].map((t) => <WatchImage key={t} src={images[t]?.[0]} alt="" sizes="(min-width:1024px) 16vw, 25vw" className="aspect-square rounded-xl" />)}
                </div>
                <p className="mt-3 font-medium group-hover:underline">{p.title}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
