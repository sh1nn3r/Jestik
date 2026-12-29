import Link from "next/link";
import { getMarket } from "@/lib/market";
import { usd } from "@/lib/format";
import { Pct } from "./ui";

export default async function TickerTape() {
  const market = await getMarket();
  const items = [
    ...[market.composite, ...market.indexes].map((ix) => ({
      href: ix.brand ? `/terminal/brands/${ix.brand.slug}` : "/terminal",
      sym: ix.symbol,
      val: ix.quote.last.toFixed(2),
      chg: ix.quote.d1.pct,
    })),
    ...market.models.map((m) => ({ href: `/terminal/watch/${m.model.ticker}`, sym: m.model.ticker, val: usd(m.quote.last), chg: m.quote.d1.pct })),
  ];
  const row = items.map((it, i) => (
    <Link key={i} href={it.href} className="flex items-center gap-2 px-4 whitespace-nowrap hover:bg-zinc-900">
      <span className="font-mono text-xs text-zinc-300">{it.sym}</span>
      <span className="text-xs tabular-nums text-zinc-400">{it.val}</span>
      <Pct value={it.chg} className="text-xs" />
    </Link>
  ));
  return (
    <div className="border-b border-line bg-panel overflow-hidden">
      <div className="tape flex w-max py-1.5">
        {row}
        {row}
      </div>
    </div>
  );
}
