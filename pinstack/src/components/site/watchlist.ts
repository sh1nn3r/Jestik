"use client";

import { useSyncExternalStore } from "react";

const KEY = "pinstack:watchlist";
const listeners = new Set<() => void>();
const EMPTY: string[] = [];
let cache: { raw: string | null; list: string[] } = { raw: null, list: EMPTY };

function read(): string[] {
  const raw = localStorage.getItem(KEY);
  if (raw !== cache.raw) {
    let list: string[] = EMPTY;
    try { list = raw ? (JSON.parse(raw) as string[]) : EMPTY; } catch {}
    cache = { raw, list };
  }
  return cache.list;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => { listeners.delete(cb); window.removeEventListener("storage", cb); };
}

/** Tickers the visitor has saved, kept in this browser only. */
export function useWatchlist() {
  const list = useSyncExternalStore(subscribe, read, () => EMPTY);
  const toggle = (ticker: string) => {
    const cur = read();
    const next = cur.includes(ticker) ? cur.filter((t) => t !== ticker) : [...cur, ticker];
    localStorage.setItem(KEY, JSON.stringify(next));
    listeners.forEach((l) => l());
  };
  return { list, has: (t: string) => list.includes(t), toggle };
}
