"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import SaveButton from "./SaveButton";

export interface Row {
  ticker: string;
  brand: string;
  brandSlug: string;
  name: string;
  reference: string;
  family: string;
  price: number;
  m1: number;
  y1: number;
  sales: number;
  image: string | null;
}

const usd = (v: number) => v.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const SORTS = {
  traded: { label: "Most traded", fn: (a: Row, b: Row) => b.sales - a.sales },
  high: { label: "Price: high to low", fn: (a: Row, b: Row) => b.price - a.price },
  low: { label: "Price: low to high", fn: (a: Row, b: Row) => a.price - b.price },
  up: { label: "Best 1-year change", fn: (a: Row, b: Row) => b.y1 - a.y1 },
  down: { label: "Worst 1-year change", fn: (a: Row, b: Row) => a.y1 - b.y1 },
} as const;
const BANDS = [
  { id: "all", label: "Any price", min: 0, max: Infinity },
  { id: "u15", label: "Under $15k", min: 0, max: 15000 },
  { id: "15-40", label: "$15k–$40k", min: 15000, max: 40000 },
  { id: "40-100", label: "$40k–$100k", min: 40000, max: 100000 },
  { id: "100", label: "$100k+", min: 100000, max: Infinity },
];

function Pct({ v }: { v: number }) {
  const r = Math.abs(v) < 0.05 ? 0 : v;
  return <span className={`tabular-nums ${r > 0 ? "text-emerald-700" : r < 0 ? "text-red-600" : "text-cc-muted"}`}>{r > 0 ? "▲ " : r < 0 ? "▼ " : ""}{Math.abs(r).toFixed(1)}%</span>;
}

export default function PricesExplorer({ rows, brands }: { rows: Row[]; brands: { slug: string; name: string }[] }) {
  const [brand, setBrand] = useState("all");
  const [band, setBand] = useState("all");
  const [sort, setSort] = useState<keyof typeof SORTS>("traded");
  const [q, setQ] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");

  const shown = useMemo(() => {
    const b = BANDS.find((x) => x.id === band)!;
    const needle = q.toLowerCase().replace(/\s+/g, "");
    return rows
      .filter((r) => (brand === "all" || r.brandSlug === brand) && r.price >= b.min && r.price < b.max)
      .filter((r) => !needle || `${r.brand}${r.name}${r.reference}${r.family}`.toLowerCase().replace(/\s+/g, "").includes(needle))
      .sort(SORTS[sort].fn);
  }, [rows, brand, band, sort, q]);

  const chip = (on: boolean) => `whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm transition ${on ? "border-cc-primary bg-cc-primary text-white" : "border-cc-border bg-white hover:border-cc-primary/40"}`;

  return (
    <div>
      <div className="sticky top-16 z-20 -mx-5 border-b border-cc-border bg-cc-bg/95 px-5 py-4 backdrop-blur">
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          <button className={chip(brand === "all")} onClick={() => setBrand("all")}>All brands</button>
          {brands.map((b) => <button key={b.slug} className={chip(brand === b.slug)} onClick={() => setBrand(b.slug)}>{b.name}</button>)}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by model or reference" className="w-full rounded-full border border-cc-border bg-white px-4 py-2 text-sm outline-none focus:border-cc-primary sm:w-64" />
          <select value={band} onChange={(e) => setBand(e.target.value)} className="rounded-full border border-cc-border bg-white px-3 py-2 text-sm" aria-label="Price range">
            {BANDS.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)} className="rounded-full border border-cc-border bg-white px-3 py-2 text-sm" aria-label="Sort">
            {Object.entries(SORTS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
          </select>
          <div className="ml-auto flex items-center gap-3">
            <span className="text-sm text-cc-muted">{shown.length} watches</span>
            <div className="flex rounded-full border border-cc-border bg-white p-0.5">
              {(["grid", "list"] as const).map((v) => (
                <button key={v} onClick={() => setView(v)} className={`rounded-full px-3 py-1 text-sm capitalize ${view === v ? "bg-cc-secondary font-medium" : "text-cc-muted"}`}>{v}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {shown.length === 0 && <p className="py-20 text-center text-cc-muted">No watches match those filters.</p>}

      {view === "grid" ? (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {shown.map((r) => (
            <Link key={r.ticker} href={`/prices/${r.ticker}`} className="group flex flex-col overflow-hidden rounded-2xl border border-cc-border bg-white transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/5">
              <div className="relative aspect-[4/3] bg-cc-photo">
                {r.image && <Image src={r.image} alt={`${r.brand} ${r.name}`} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition duration-500 group-hover:scale-[1.03]" />}
                <div className="absolute right-3 top-3"><SaveButton ticker={r.ticker} compact /></div>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex justify-between text-[11px] uppercase tracking-wider text-cc-muted"><span>{r.brand}</span><span className="font-mono normal-case">{r.reference.split(".")[0]}</span></div>
                <p className="mt-1.5 line-clamp-2 font-medium leading-snug group-hover:text-cc-primary">{r.name}</p>
                <div className="mt-auto flex items-baseline justify-between pt-4">
                  <span className="text-lg font-semibold tabular-nums">{usd(r.price)}</span>
                  <span className="text-sm"><Pct v={r.y1} /></span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-8 overflow-hidden rounded-2xl border border-cc-border bg-white">
          <table className="w-full text-sm">
            <thead className="bg-cc-secondary/60 text-xs text-cc-muted">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Watch</th>
                <th className="hidden px-4 py-3 text-left font-medium md:table-cell">Reference</th>
                <th className="px-4 py-3 text-right font-medium">Price</th>
                <th className="hidden px-4 py-3 text-right font-medium sm:table-cell">30 days</th>
                <th className="px-4 py-3 text-right font-medium">1 year</th>
                <th className="hidden px-4 py-3 text-right font-medium lg:table-cell">Sales</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cc-border">
              {shown.map((r) => (
                <tr key={r.ticker} className="hover:bg-cc-accent/40">
                  <td className="px-4 py-2.5">
                    <Link href={`/prices/${r.ticker}`} className="flex items-center gap-3 hover:text-cc-primary">
                      <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-cc-photo">{r.image && <Image src={r.image} alt="" fill sizes="44px" className="object-cover" />}</span>
                      <span><span className="text-cc-muted">{r.brand}</span> {r.name}</span>
                    </Link>
                  </td>
                  <td className="hidden px-4 py-2.5 font-mono text-xs text-cc-muted md:table-cell">{r.reference}</td>
                  <td className="px-4 py-2.5 text-right font-medium tabular-nums">{usd(r.price)}</td>
                  <td className="hidden px-4 py-2.5 text-right sm:table-cell"><Pct v={r.m1} /></td>
                  <td className="px-4 py-2.5 text-right"><Pct v={r.y1} /></td>
                  <td className="hidden px-4 py-2.5 text-right tabular-nums text-cc-muted lg:table-cell">{r.sales}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
