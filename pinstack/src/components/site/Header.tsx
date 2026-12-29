"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { SearchItem } from "@/lib/public";
import Search from "./Search";
import { useWatchlist } from "./watchlist";

export const NAV = [
  { href: "/prices", label: "Prices" },
  { href: "/brands", label: "Brands" },
  { href: "/market", label: "Market report" },
  { href: "/compare", label: "Compare" },
  { href: "/guides", label: "Guides" },
  { href: "/sell", label: "Sell" },
];

export default function Header({ items, name }: { items: SearchItem[]; name: string }) {
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { list } = useWatchlist();

  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) {
    setLastPath(path);
    setMenu(false);
  }
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
  }, [menu]);

  const active = (href: string) => path === href || path.startsWith(`${href}/`);

  return (
    <header className={`sticky top-0 z-40 border-b transition-colors ${scrolled || menu ? "border-cc-border bg-cc-bg/95 backdrop-blur" : "border-transparent bg-cc-bg/80 backdrop-blur"}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-5">
        <Link href="/" className="flex items-center gap-2 text-cc-primary">
          <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden><circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M12 6v6l4 2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          <span className="font-display text-xl tracking-tight">{name}</span>
        </Link>
        <nav className="hidden lg:flex items-center gap-1 text-sm">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={`rounded-full px-3 py-1.5 ${active(n.href) ? "bg-cc-accent text-cc-primary" : "text-cc-muted hover:text-cc-fg"}`}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto hidden md:block w-72 xl:w-80">
          <Search items={items} />
        </div>
        <Link href="/watchlist" className="relative hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full text-cc-muted hover:bg-cc-secondary hover:text-cc-fg" aria-label="Watchlist">
          <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m10 2.5 2.3 4.8 5.2.7-3.8 3.6.9 5.2L10 14.3l-4.6 2.5.9-5.2L2.5 8l5.2-.7z" strokeLinejoin="round" /></svg>
          {list.length > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-cc-primary px-1 text-[10px] text-white">{list.length}</span>}
        </Link>
        <Link href="/value" className="hidden sm:inline-flex ml-auto md:ml-0 rounded-full bg-cc-primary px-4 py-2 text-sm font-medium text-white hover:bg-cc-primary-hover">
          Value my watch
        </Link>
        <button onClick={() => setMenu((m) => !m)} className="ml-auto sm:ml-0 lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-cc-secondary" aria-label="Menu" aria-expanded={menu}>
          <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            {menu ? <path d="m5 5 10 10M15 5 5 15" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
          </svg>
        </button>
      </div>
      {menu && (
        <div className="lg:hidden h-[calc(100dvh-4rem)] overflow-y-auto border-t border-cc-border bg-cc-bg px-5 py-5">
          <Search items={items} onDone={() => setMenu(false)} />
          <nav className="mt-6 flex flex-col">
            {[...NAV, { href: "/value", label: "Value my watch" }, { href: "/watchlist", label: `Watchlist${list.length ? ` (${list.length})` : ""}` }, { href: "/faq", label: "FAQ" }, { href: "/contact", label: "Contact" }].map((n) => (
              <Link key={n.href} href={n.href} className="border-b border-cc-border py-4 font-display text-2xl">{n.label}</Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
