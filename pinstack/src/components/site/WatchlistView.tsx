"use client";

import Image from "next/image";
import Link from "next/link";
import type { SearchItem } from "@/lib/public";
import SaveButton from "./SaveButton";
import Search from "./Search";
import { useWatchlist } from "./watchlist";

const usd = (v: number) => v.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default function WatchlistView({ items }: { items: (SearchItem & { y1: number })[] }) {
  const { list } = useWatchlist();
  const saved = list.map((t) => items.find((i) => i.ticker === t)).filter((x): x is SearchItem & { y1: number } => !!x);
  const total = saved.reduce((n, s) => n + s.price, 0);
  return (
    <div>
      <div className="max-w-xl"><Search items={items} placeholder="Find a watch to add…" /></div>
      {saved.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-cc-border bg-white p-10 text-center">
          <p className="font-display text-2xl">Nothing saved yet</p>
          <p className="mt-2 text-cc-muted">Tap the star on any watch to follow its price here. Saved watches stay in this browser.</p>
          <Link href="/prices" className="mt-6 inline-flex rounded-full bg-cc-primary px-6 py-3 text-sm font-medium text-white">Browse prices</Link>
        </div>
      ) : (
        <>
          <p className="mt-8 text-sm text-cc-muted">{saved.length} watch{saved.length === 1 ? "" : "es"} · combined value <span className="font-medium text-cc-fg">{usd(total)}</span></p>
          <ul className="mt-4 divide-y divide-cc-border overflow-hidden rounded-3xl border border-cc-border bg-white">
            {saved.map((s) => (
              <li key={s.ticker} className="flex items-center gap-4 px-4 py-3 sm:px-6">
                <Link href={`/prices/${s.ticker}`} className="flex min-w-0 flex-1 items-center gap-4 hover:text-cc-primary">
                  <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-cc-photo">{s.image && <Image src={s.image} alt="" fill sizes="56px" className="object-cover" />}</span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{s.brand} {s.name}</span>
                    <span className="font-mono text-xs text-cc-muted">{s.reference}</span>
                  </span>
                </Link>
                <span className="text-right">
                  <span className="block font-medium tabular-nums">{usd(s.price)}</span>
                  <span className={`text-xs tabular-nums ${s.y1 > 0.05 ? "text-emerald-700" : s.y1 < -0.05 ? "text-red-600" : "text-cc-muted"}`}>{s.y1 >= 0 ? "+" : ""}{s.y1.toFixed(1)}% 1y</span>
                </span>
                <SaveButton ticker={s.ticker} compact />
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-cc-muted">Want an email when one moves? Open the watch and set a price alert.</p>
        </>
      )}
    </div>
  );
}
