"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { SearchItem } from "@/lib/public";

const usd = (v: number) => v.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

export function matchItems(items: SearchItem[], q: string, limit = 8) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return items
    .map((it) => {
      const hay = `${it.brand} ${it.name} ${it.reference}`.toLowerCase();
      const hayN = norm(hay);
      let score = 0;
      for (const w of words) {
        if (hay.includes(w)) score += 2;
        else if (hayN.includes(norm(w))) score += 1;
        else return null;
      }
      if (norm(it.reference).startsWith(norm(q))) score += 3;
      return { it, score };
    })
    .filter((x): x is { it: SearchItem; score: number } => !!x)
    .sort((a, b) => b.score - a.score || b.it.price - a.it.price)
    .slice(0, limit)
    .map((x) => x.it);
}

/**
 * Reference search with keyboard navigation. `target` picks where a result goes:
 * its price page, or the valuation tool preselected to it.
 */
export default function Search({
  items,
  target = "price",
  placeholder = "Search a reference, e.g. 126610LN or Nautilus",
  size = "md",
  autoFocus = false,
  onDone,
  tone = "light",
}: {
  items: SearchItem[];
  target?: "price" | "value";
  placeholder?: string;
  size?: "md" | "lg";
  autoFocus?: boolean;
  onDone?: () => void;
  tone?: "light" | "dark";
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const results = useMemo(() => matchItems(items, q), [items, q]);

  useEffect(() => {
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const go = (it: SearchItem) => {
    setOpen(false);
    setQ("");
    onDone?.();
    router.push(target === "value" ? `/value?ref=${it.ticker}` : `/prices/${it.ticker}`);
  };

  const lg = size === "lg";
  return (
    <div ref={box} className="relative w-full">
      <div className={`flex items-center gap-2 ${tone === "dark" ? "rounded-lg bg-white/10 text-white focus-within:bg-white/15" : `rounded-full border border-cc-border bg-white ${lg ? "shadow-lg shadow-black/5" : ""}`} ${lg ? "pl-5 pr-2 py-2" : "pl-3.5 pr-3 py-2"}`}>
        <svg aria-hidden viewBox="0 0 20 20" className={`${lg ? "h-5 w-5" : "h-4 w-4"} shrink-0 ${tone === "dark" ? "text-white/60" : "text-cc-muted"}`} fill="none" stroke="currentColor" strokeWidth="2"><circle cx="9" cy="9" r="6" /><path d="m14 14 4 4" /></svg>
        <input
          value={q}
          autoFocus={autoFocus}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
            else if (e.key === "Enter" && results[active]) { e.preventDefault(); go(results[active]); }
            else if (e.key === "Escape") setOpen(false);
          }}
          placeholder={placeholder}
          aria-label="Search watches"
          className={`min-w-0 flex-1 bg-transparent outline-none ${tone === "dark" ? "placeholder:text-white/50" : "placeholder:text-cc-muted/80"} ${lg ? "text-base py-1.5" : "text-sm"}`}
        />
        {lg && (
          <button
            onClick={() => (results[active] ? go(results[active]) : router.push(target === "value" ? "/value" : "/prices"))}
            className="shrink-0 rounded-full bg-cc-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-cc-primary-hover"
          >
            {target === "value" ? "Value it" : "Search"}
          </button>
        )}
      </div>
      {open && q && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-cc-border bg-white text-left shadow-xl shadow-black/10">
          {results.length ? (
            <ul role="listbox">
              {results.map((it, i) => (
                <li key={it.ticker} role="option" aria-selected={i === active}>
                  <button
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(it)}
                    className={`flex w-full items-center gap-3 px-3 py-2.5 text-left ${i === active ? "bg-cc-accent/60" : ""}`}
                  >
                    <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-cc-photo">
                      {it.image && <Image src={it.image} alt="" fill sizes="40px" className="object-cover" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-cc-fg">{it.brand} {it.name}</span>
                      <span className="block font-mono text-xs text-cc-muted">{it.reference}</span>
                    </span>
                    <span className="text-sm tabular-nums text-cc-fg">{usd(it.price)}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-4 text-sm text-cc-muted">
              No match. <a href="/value#manual" className="text-cc-primary underline">Request a manual valuation</a>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
