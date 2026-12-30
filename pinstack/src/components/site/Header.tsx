"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Activity, SearchItem } from "@/lib/public";
import Search from "./Search";
import { useWatchlist } from "./watchlist";

export const NAV = [
  { href: "/prices", label: "Prices" },
  { href: "/brands", label: "Brands" },
  { href: "/market", label: "Market" },
  { href: "/compare", label: "Compare" },
  { href: "/guides", label: "Guides" },
  { href: "/sell", label: "Sell" },
];

const usd = (v: number) => v.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const ago = (day: string, now: string) => {
  const d = Math.round((Date.parse(now) - Date.parse(day)) / 864e5);
  return d <= 0 ? "today" : d === 1 ? "1 day ago" : d < 30 ? `${d} days ago` : new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
};

export function Logo({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
      <span className="text-lg font-semibold tracking-tight">{name}</span>
    </span>
  );
}

export default function Header({ items, name, activity, asOf }: { items: SearchItem[]; name: string; activity: Activity[]; asOf: string }) {
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) {
    setLastPath(path);
    setMenu(false);
  }
  const { list } = useWatchlist();
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
  }, [menu]);
  const active = (href: string) => path === href || path.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 bg-cc-ink text-white">
      <div className="mx-auto flex h-14 max-w-[1320px] items-center gap-5 px-5">
        <Link href="/" aria-label={`${name} home`}><Logo name={name} /></Link>
        <div className="hidden w-full max-w-md md:block"><Search items={items} tone="dark" placeholder="Search brands, models, references…" /></div>
        <nav className="ml-auto hidden items-center gap-6 text-sm lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={active(n.href) ? "text-white" : "text-white/65 hover:text-white"}>{n.label}</Link>
          ))}
          {/* Ask Chris is a separate app served at /app, so it needs a full page load. */}
          <a href="/app" className="rounded-full border border-white/25 px-3 py-1 text-white hover:bg-white/10">Ask Chris</a>
        </nav>
        <Link href="/watchlist" className="relative ml-auto hidden h-9 w-9 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white sm:inline-flex lg:ml-0" aria-label="Watchlist">
          <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M10 17s-6.5-3.8-6.5-8.6A3.6 3.6 0 0 1 10 6a3.6 3.6 0 0 1 6.5 2.4C16.5 13.2 10 17 10 17z" strokeLinejoin="round" /></svg>
          {list.length > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-400 px-1 text-[10px] font-medium text-cc-ink">{list.length}</span>}
        </Link>
        <Link href="/value" className="hidden rounded-full bg-white px-4 py-1.5 text-sm font-medium text-cc-ink hover:bg-white/90 sm:inline-flex">Value my watch</Link>
        <button onClick={() => setMenu((m) => !m)} className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/10 sm:ml-0 lg:hidden" aria-label="Menu" aria-expanded={menu}>
          <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">{menu ? <path d="m5 5 10 10M15 5 5 15" /> : <path d="M3 6h14M3 10h14M3 14h14" />}</svg>
        </button>
      </div>
      {activity.length > 0 && (
        <div className="overflow-hidden border-t border-white/10">
          <div className="tape flex w-max py-2 text-[13px]">
            {[0, 1].map((k) => (
              <div key={k} className="flex" aria-hidden={k === 1}>
                {activity.map((a, i) => (
                  <Link key={`${a.ticker}-${i}`} href={`/prices/${a.ticker}`} className="flex items-center gap-2 whitespace-nowrap px-5 text-white/75 hover:text-white">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    <span className="text-emerald-300">Sold</span>
                    <span>{a.label}</span>
                    <span className="text-white">{usd(a.price)}</span>
                    <span className="text-white/40">{ago(a.date, asOf)}</span>
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
      {menu && (
        <div className="h-[calc(100dvh-5.5rem)] overflow-y-auto bg-cc-ink px-5 py-5 lg:hidden">
          <Search items={items} tone="dark" onDone={() => setMenu(false)} />
          <nav className="mt-4 flex flex-col">
            {[...NAV, { href: "/value", label: "Value my watch" }, { href: "/watchlist", label: `Watchlist${list.length ? ` (${list.length})` : ""}` }, { href: "/faq", label: "FAQ" }, { href: "/contact", label: "Contact" }].map((n) => (
              <Link key={n.href} href={n.href} className="border-b border-white/10 py-4 text-xl">{n.label}</Link>
            ))}
            <a href="/app" className="border-b border-white/10 py-4 text-xl">Ask Chris</a>
          </nav>
        </div>
      )}
    </header>
  );
}
