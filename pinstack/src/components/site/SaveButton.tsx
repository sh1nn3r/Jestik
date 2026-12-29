"use client";

import { useWatchlist } from "./watchlist";

export default function SaveButton({ ticker, compact = false }: { ticker: string; compact?: boolean }) {
  const { has, toggle } = useWatchlist();
  const on = has(ticker);
  return (
    <button
      type="button"
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(ticker); }}
      aria-pressed={on}
      aria-label={on ? "Remove from watchlist" : "Save to watchlist"}
      className={compact
        ? `inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 backdrop-blur shadow-sm ${on ? "text-amber-500" : "text-cc-muted hover:text-cc-fg"}`
        : `inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium ${on ? "border-amber-300 bg-amber-50 text-amber-700" : "border-cc-border bg-white hover:border-cc-primary/40"}`}
    >
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6"><path d="m10 2.5 2.3 4.8 5.2.7-3.8 3.6.9 5.2L10 14.3l-4.6 2.5.9-5.2L2.5 8l5.2-.7z" strokeLinejoin="round" /></svg>
      {!compact && (on ? "Saved" : "Save")}
    </button>
  );
}
