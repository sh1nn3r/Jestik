import type { Metadata } from "next";
import Link from "next/link";
import { Change } from "@/components/site/bits";
import { usd } from "@/lib/format";
import { getPublicMarket } from "@/lib/public";

export const metadata: Metadata = {
  title: "Watch prices",
  description: "Current market prices for Rolex, Patek Philippe, Audemars Piguet, Omega and more, with 30-day and 1-year changes.",
};

export default async function PricesPage() {
  const market = await getPublicMarket();
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <p className="text-xs font-medium uppercase tracking-widest text-cc-muted">As of {market.asOf}</p>
      <h1 className="mt-1 text-3xl sm:text-4xl font-semibold tracking-tight">Watch prices</h1>
      <div className="mt-10 space-y-10">
        {market.brands.map((b) => {
          const models = market.models.filter((m) => m.brand.slug === b.slug && m.quote.last > 0);
          if (!models.length) return null;
          return (
            <section key={b.slug}>
              <h2 className="text-lg font-semibold">{b.name}</h2>
              <div className="mt-3 overflow-hidden rounded-2xl border border-cc-border bg-white">
                <table className="w-full text-sm">
                  <thead className="bg-cc-secondary/60 text-xs text-cc-muted">
                    <tr>
                      <th className="text-left font-medium px-4 py-2.5">Watch</th>
                      <th className="text-left font-medium px-4 py-2.5 hidden sm:table-cell">Reference</th>
                      <th className="text-right font-medium px-4 py-2.5">Price</th>
                      <th className="text-right font-medium px-4 py-2.5">30 days</th>
                      <th className="text-right font-medium px-4 py-2.5 hidden sm:table-cell">1 year</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cc-border">
                    {models.map((m) => (
                      <tr key={m.model.ticker} className="hover:bg-cc-accent/40">
                        <td className="px-4 py-3">
                          <Link href={`/prices/${m.model.ticker}`} className="hover:text-cc-primary hover:underline">{m.model.name}</Link>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-cc-muted hidden sm:table-cell">{m.model.reference}</td>
                        <td className="px-4 py-3 text-right tabular-nums font-medium">{usd(m.quote.last)}</td>
                        <td className="px-4 py-3 text-right"><Change value={m.quote.m1.pct} /></td>
                        <td className="px-4 py-3 text-right hidden sm:table-cell"><Change value={m.quote.y1.pct} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
