import Link from "next/link";
import { usd } from "@/lib/format";
import type { ModelView } from "@/lib/types";
import { Pct, Sparkline } from "./ui";

export default function ModelTable({ models, showBrand = true }: { models: ModelView[]; showBrand?: boolean }) {
  return (
    <div className="overflow-x-auto -mx-4 sm:mx-0">
      <table className="w-full text-sm">
        <thead className="text-[11px] uppercase tracking-wide text-zinc-500">
          <tr className="border-b border-line">
            <th className="text-left font-medium py-2 pl-4 sm:pl-0">Ticker</th>
            <th className="text-left font-medium py-2">Watch</th>
            <th className="text-right font-medium py-2">Value</th>
            <th className="text-right font-medium py-2">1D</th>
            <th className="text-right font-medium py-2 hidden sm:table-cell">1M</th>
            <th className="text-right font-medium py-2">1Y</th>
            <th className="text-right font-medium py-2 hidden md:table-cell">vs Retail</th>
            <th className="py-2 pr-4 sm:pr-0 hidden sm:table-cell" />
          </tr>
        </thead>
        <tbody>
          {models.map((m) => (
            <tr key={m.model.ticker} className="border-b border-line/60 hover:bg-zinc-900/60">
              <td className="py-2.5 pl-4 sm:pl-0">
                <Link href={`/terminal/watch/${m.model.ticker}`} className="font-mono text-xs text-gold hover:underline">
                  {m.model.ticker}
                </Link>
              </td>
              <td className="py-2.5">
                <Link href={`/terminal/watch/${m.model.ticker}`} className="hover:underline">
                  {showBrand && <span className="text-zinc-500">{m.brand.name} </span>}
                  {m.model.name}
                </Link>
              </td>
              <td className="py-2.5 text-right tabular-nums">{usd(m.quote.last)}</td>
              <td className="py-2.5 text-right"><Pct value={m.quote.d1.pct} /></td>
              <td className="py-2.5 text-right hidden sm:table-cell"><Pct value={m.quote.m1.pct} /></td>
              <td className="py-2.5 text-right"><Pct value={m.quote.y1.pct} /></td>
              <td className="py-2.5 text-right hidden md:table-cell"><Pct value={m.quote.premiumPct} /></td>
              <td className="py-2.5 pr-4 sm:pr-0 pl-4 hidden sm:table-cell"><Sparkline series={m.series} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
