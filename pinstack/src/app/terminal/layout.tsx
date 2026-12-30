import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import TickerTape from "@/components/TickerTape";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: { default: "Market Terminal", template: `%s · ${SITE.name} Terminal` },
};

export default function TerminalLayout({ children }: LayoutProps<"/terminal">) {
  return (
    <div className="terminal min-h-screen flex flex-col">
      <header className="border-b border-line bg-ink/90 backdrop-blur sticky top-0 z-20">
        <div className="mx-auto max-w-7xl px-4 h-14 flex items-center gap-4 sm:gap-6">
          <Link href="/terminal" className="font-semibold tracking-[0.2em] text-gold">
            PINSTACK<span className="ml-2 text-[10px] tracking-widest text-zinc-500">TERMINAL</span>
          </Link>
          <nav className="flex gap-3 sm:gap-5 text-sm text-zinc-400 whitespace-nowrap">
            <Link href="/terminal" className="hover:text-zinc-100">Markets</Link>
            <Link href="/terminal/watches" className="hover:text-zinc-100">Watches</Link>
            <Link href="/terminal/methodology" className="hover:text-zinc-100 hidden sm:inline">Methodology</Link>
          </nav>
          <Link href="/" className="ml-auto text-sm text-zinc-400 hover:text-zinc-100 whitespace-nowrap">
            ← {SITE.name}.com
          </Link>
        </div>
      </header>
      <Suspense fallback={<div className="h-8 border-b border-line bg-panel" />}>
        <TickerTape />
      </Suspense>
      <main className="mx-auto w-full max-w-7xl px-4 py-6 flex-1">{children}</main>
      <footer className="border-t border-line text-xs text-zinc-500">
        <div className="mx-auto max-w-7xl px-4 py-6 flex flex-wrap gap-x-6 gap-y-2 justify-between">
          <span>Values are estimates from wholesale dealer prices. Not offers to buy or sell; no trading.</span>
          <a href="https://www.tradingview.com/" className="hover:text-zinc-300">Charts by TradingView Lightweight Charts™</a>
        </div>
      </footer>
    </div>
  );
}
