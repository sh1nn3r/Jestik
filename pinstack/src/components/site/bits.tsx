import Image from "next/image";
import Link from "next/link";
import { usd } from "@/lib/format";
import type { ModelView } from "@/lib/types";
import SaveButton from "./SaveButton";

export function Change({ value, className = "" }: { value: number | null; className?: string }) {
  if (value === null) return <span className={`text-cc-muted ${className}`}>—</span>;
  const r = Math.abs(value) < 0.05 ? 0 : value;
  const tone = r > 0 ? "text-emerald-700" : r < 0 ? "text-red-600" : "text-cc-muted";
  return <span className={`tabular-nums whitespace-nowrap ${tone} ${className}`}>{r > 0 ? "▲ " : r < 0 ? "▼ " : ""}{Math.abs(r).toFixed(1)}%</span>;
}

export function Kicker({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`text-xs font-medium uppercase tracking-[0.18em] text-cc-muted ${className}`}>{children}</p>;
}

export function Section({ title, kicker, intro, action, children, className = "" }: { title: string; kicker?: string; intro?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`mx-auto max-w-7xl px-5 py-16 sm:py-20 ${className}`}>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          {kicker && <Kicker>{kicker}</Kicker>}
          <h2 className="mt-2 text-3xl sm:text-4xl">{title}</h2>
          {intro && <p className="mt-3 text-cc-muted">{intro}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function WatchImage({ src, alt, sizes, className = "", priority = false }: { src: string | null | undefined; alt: string; sizes: string; className?: string; priority?: boolean }) {
  return (
    <div className={`relative overflow-hidden bg-cc-photo ${className}`}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover transition duration-500 group-hover:scale-[1.03]" />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-cc-muted/40">
          <svg viewBox="0 0 24 24" className="h-12 w-12" fill="none" stroke="currentColor" strokeWidth="1"><circle cx="12" cy="12" r="7" /><path d="M9 3h6l-1 2h-4zM9 21h6l-1-2h-4zM12 8v4l2.5 1.5" /></svg>
        </div>
      )}
    </div>
  );
}

export function PriceCard({ m, image }: { m: ModelView; image?: string | null }) {
  return (
    <Link href={`/prices/${m.model.ticker}`} className="group flex flex-col overflow-hidden rounded-2xl border border-cc-border bg-white transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/5">
      <div className="relative">
        <WatchImage src={image} alt={`${m.brand.name} ${m.model.name}`} sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="aspect-[4/3]" />
        <div className="absolute right-3 top-3"><SaveButton ticker={m.model.ticker} compact /></div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider text-cc-muted">
          <span className="truncate">{m.brand.name}</span>
          <span className="font-mono normal-case tracking-normal">{m.model.reference.split(".")[0]}</span>
        </div>
        <p className="mt-1.5 line-clamp-2 font-medium leading-snug group-hover:text-cc-primary">{m.model.name}</p>
        <div className="mt-auto flex items-baseline justify-between pt-4">
          <span className="text-lg font-semibold tabular-nums">{usd(m.quote.last)}</span>
          <Change value={m.quote.y1.pct} className="text-sm" />
        </div>
      </div>
    </Link>
  );
}

export const btn = "inline-flex items-center justify-center gap-2 rounded-full bg-cc-primary px-6 py-3 text-sm font-medium text-white transition hover:bg-cc-primary-hover";
export const btnGhost = "inline-flex items-center justify-center gap-2 rounded-full border border-cc-border bg-white px-6 py-3 text-sm font-medium transition hover:border-cc-primary/40";
export const btnLight = "inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-cc-primary transition hover:bg-cc-accent";
