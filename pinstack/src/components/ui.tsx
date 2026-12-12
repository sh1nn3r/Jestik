import Link from "next/link";
import { pct, tone } from "@/lib/format";
import type { Point } from "@/lib/types";

export function Pct({ value, className = "" }: { value: number | null; className?: string }) {
  if (value === null) return <span className={`text-zinc-500 ${className}`}>—</span>;
  return <span className={`tabular-nums ${tone(value)} ${className}`}>{pct(value)}</span>;
}

export function PctPill({ value }: { value: number }) {
  const bg = value >= 0.005 ? "bg-up/15 text-up" : value <= -0.005 ? "bg-down/15 text-down" : "bg-zinc-800 text-zinc-400";
  return <span className={`tabular-nums text-xs font-medium px-1.5 py-0.5 rounded ${bg}`}>{pct(value)}</span>;
}

/** Tiny server-rendered SVG line of the last `days` points. */
export function Sparkline({ series, days = 90, width = 96, height = 28 }: { series: Point[]; days?: number; width?: number; height?: number }) {
  const pts = series.slice(-days);
  const vals = pts.map((p) => p.value);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = max - min || 1;
  const d = pts
    .map((p, i) => `${i ? "L" : "M"}${((i / (pts.length - 1)) * width).toFixed(1)},${(height - ((p.value - min) / span) * height).toFixed(1)}`)
    .join("");
  const up = vals[vals.length - 1] >= vals[0];
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden className="overflow-visible">
      <path d={d} fill="none" stroke={up ? "var(--color-up)" : "var(--color-down)"} strokeWidth={1.5} />
    </svg>
  );
}

export function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-line bg-panel px-3 py-2">
      <div className="text-[11px] uppercase tracking-wide text-zinc-500">{label}</div>
      <div className="mt-0.5 font-medium tabular-nums">{children}</div>
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-xl border border-line bg-panel p-4 sm:p-5 ${className}`}>{children}</section>;
}

export function Crumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav className="text-sm text-zinc-500 mb-4 flex gap-1.5 flex-wrap">
      {items.map((it, i) => (
        <span key={i} className="flex gap-1.5">
          {i > 0 && <span>/</span>}
          {it.href ? (
            <Link href={it.href} className="hover:text-zinc-200">
              {it.label}
            </Link>
          ) : (
            <span className="text-zinc-300">{it.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
