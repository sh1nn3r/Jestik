import Link from "next/link";
import { usd } from "@/lib/format";
import type { ModelView } from "@/lib/types";

export function Change({ value, className = "" }: { value: number | null; className?: string }) {
  if (value === null) return <span className={`text-cc-muted ${className}`}>—</span>;
  const r = Math.abs(value) < 0.05 ? 0 : value;
  const tone = r > 0 ? "text-emerald-700" : r < 0 ? "text-red-600" : "text-cc-muted";
  return <span className={`tabular-nums ${tone} ${className}`}>{r > 0 ? "▲" : r < 0 ? "▼" : ""} {Math.abs(r).toFixed(1)}%</span>;
}

export function Section({ title, kicker, action, children }: { title: string; kicker?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          {kicker && <p className="text-xs font-medium uppercase tracking-widest text-cc-muted">{kicker}</p>}
          <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight">{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function PriceCard({ m }: { m: ModelView }) {
  return (
    <Link href={`/prices/${m.model.ticker}`} className="group rounded-2xl border border-cc-border bg-white p-5 hover:border-cc-primary/40 hover:shadow-sm transition">
      <div className="flex items-center justify-between text-xs text-cc-muted">
        <span className="uppercase tracking-wide">{m.brand.name}</span>
        <span className="font-mono">{m.model.reference}</span>
      </div>
      <p className="mt-2 font-medium leading-snug group-hover:text-cc-primary">{m.model.name}</p>
      <div className="mt-4 flex items-baseline justify-between">
        <span className="text-xl font-semibold tabular-nums">{usd(m.quote.last)}</span>
        <Change value={m.quote.m1.pct} className="text-sm" />
      </div>
      <p className="mt-1 text-xs text-cc-muted">30-day change</p>
    </Link>
  );
}

export const btn = "inline-flex items-center justify-center rounded-full bg-cc-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-cc-primary-hover";
export const btnGhost = "inline-flex items-center justify-center rounded-full border border-cc-border bg-white px-5 py-2.5 text-sm font-medium hover:border-cc-primary/40";
