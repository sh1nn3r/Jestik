import Link from "next/link";
import PriceChart from "@/components/PriceChart";
import ModelTable from "@/components/ModelTable";
import { Card, Pct, PctPill, Sparkline, Stat } from "@/components/ui";
import { getPublicMarket as getMarket } from "@/lib/public";
import { level, usd } from "@/lib/format";

export default async function Home() {
  const market = await getMarket();
  const { composite } = market;
  const byMonth = [...market.models].sort((a, b) => b.quote.m1.pct - a.quote.m1.pct);
  const premiums = market.models
    .filter((m) => m.quote.premiumPct !== null)
    .sort((a, b) => b.quote.premiumPct! - a.quote.premiumPct!);

  return (
    <div className="space-y-6">
      {market.source === "sample" && (
        <div className="rounded-lg border border-gold/30 bg-gold/5 px-4 py-2 text-sm text-gold/90">
          Prototype: showing generated sample data. Connect Supabase to load real retail prices and sales.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <div className="flex items-baseline gap-3 mb-1">
            <h1 className="text-lg font-semibold">{composite.name}</h1>
            <span className="font-mono text-xs text-zinc-500">{composite.symbol}</span>
          </div>
          <p className="text-xs text-zinc-500 mb-4">
            Equal-weighted across {market.indexes.length} brand indexes · {composite.constituents.length} models · as of {market.asOf}
          </p>
          <PriceChart series={composite.series} kind="index" />
        </Card>

        <div className="grid grid-cols-2 gap-3 content-start">
          <Stat label="Level">{level(composite.quote.last)}</Stat>
          <Stat label="1 Day"><Pct value={composite.quote.d1.pct} /></Stat>
          <Stat label="1 Month"><Pct value={composite.quote.m1.pct} /></Stat>
          <Stat label="YTD"><Pct value={composite.quote.ytd.pct} /></Stat>
          <Stat label="1 Year"><Pct value={composite.quote.y1.pct} /></Stat>
          <Stat label="52W Range">
            <span className="text-xs">{level(composite.quote.low52)} – {level(composite.quote.high52)}</span>
          </Stat>
          {premiums.length > 0 && <Card className="col-span-2 !p-4">
            <h2 className="text-xs uppercase tracking-wide text-zinc-500 mb-2">Highest premium to retail</h2>
            <ul className="space-y-1.5 text-sm">
              {premiums.slice(0, 5).map((m) => (
                <li key={m.model.ticker} className="flex justify-between gap-2">
                  <Link href={`/terminal/watch/${m.model.ticker}`} className="truncate hover:underline">{m.model.name}</Link>
                  <Pct value={m.quote.premiumPct} />
                </li>
              ))}
            </ul>
          </Card>}
        </div>
      </div>

      <section>
        <h2 className="text-sm uppercase tracking-wide text-zinc-500 mb-3">Brand Indexes</h2>
        <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {market.indexes.map((ix) => (
            <Link
              key={ix.symbol}
              href={`/terminal/brands/${ix.brand!.slug}`}
              className="rounded-xl border border-line bg-panel p-4 hover:border-zinc-600 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ background: ix.brand!.color }} />
                  <span className="font-mono text-xs text-zinc-400">{ix.symbol}</span>
                </div>
                <PctPill value={ix.quote.d1.pct} />
              </div>
              <div className="mt-1 font-medium">{ix.brand!.name}</div>
              <div className="mt-2 flex items-end justify-between">
                <div>
                  <div className="text-xl font-semibold tabular-nums">{level(ix.quote.last)}</div>
                  <div className="text-xs text-zinc-500">
                    1Y <Pct value={ix.quote.y1.pct} />
                  </div>
                </div>
                <Sparkline series={ix.series} days={180} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <h2 className="text-sm uppercase tracking-wide text-zinc-500 mb-3">Top movers · 1 month</h2>
          <Movers models={byMonth.slice(0, 5)} />
        </Card>
        <Card>
          <h2 className="text-sm uppercase tracking-wide text-zinc-500 mb-3">Biggest decliners · 1 month</h2>
          <Movers models={byMonth.slice(-5).reverse()} />
        </Card>
      </div>

      <Card>
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="text-sm uppercase tracking-wide text-zinc-500">All watches</h2>
          <Link href="/terminal/watches" className="text-xs text-zinc-400 hover:text-zinc-100">View all →</Link>
        </div>
        <ModelTable models={[...market.models].sort((a, b) => b.quote.last - a.quote.last).slice(0, 10)} />
      </Card>
    </div>
  );
}

function Movers({ models }: { models: Awaited<ReturnType<typeof getMarket>>["models"] }) {
  return (
    <ul className="divide-y divide-line/60">
      {models.map((m) => (
        <li key={m.model.ticker} className="py-2 flex items-center gap-3">
          <Link href={`/terminal/watch/${m.model.ticker}`} className="flex-1 min-w-0">
            <div className="font-mono text-xs text-gold">{m.model.ticker}</div>
            <div className="text-sm truncate">{m.brand.name} {m.model.name}</div>
          </Link>
          <Sparkline series={m.series} days={30} width={72} />
          <div className="text-right w-24">
            <div className="text-sm tabular-nums">{usd(m.quote.last)}</div>
            <Pct value={m.quote.m1.pct} className="text-xs" />
          </div>
        </li>
      ))}
    </ul>
  );
}
