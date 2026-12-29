"use client";

import { useRouter } from "next/navigation";

export default function ComparePicker({ options, a, b }: { options: { ticker: string; label: string; brand: string }[]; a: string; b: string }) {
  const router = useRouter();
  const brands = [...new Set(options.map((o) => o.brand))];
  const set = (side: "a" | "b", v: string) => router.replace(`/compare?a=${side === "a" ? v : a}&b=${side === "b" ? v : b}`, { scroll: false });
  const sel = (side: "a" | "b", value: string) => (
    <select value={value} onChange={(e) => set(side, e.target.value)} className="w-full rounded-full border border-cc-border bg-white px-4 py-2.5 text-sm outline-none focus:border-cc-primary" aria-label={side === "a" ? "First watch" : "Second watch"}>
      {brands.map((br) => (
        <optgroup key={br} label={br}>
          {options.filter((o) => o.brand === br).map((o) => <option key={o.ticker} value={o.ticker}>{o.label}</option>)}
        </optgroup>
      ))}
    </select>
  );
  return (
    <div className="grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
      {sel("a", a)}
      <button onClick={() => router.replace(`/compare?a=${b}&b=${a}`, { scroll: false })} className="mx-auto rounded-full border border-cc-border bg-white px-3 py-2 text-sm text-cc-muted hover:text-cc-fg" aria-label="Swap">⇄</button>
      {sel("b", b)}
    </div>
  );
}
