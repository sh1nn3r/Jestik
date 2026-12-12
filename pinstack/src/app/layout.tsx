import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import TickerTape from "@/components/TickerTape";
import { STORE_ORIGIN } from "@/lib/catalog";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Pinstack — The Watch Market Exchange", template: "%s · Pinstack" },
  description: "Luxury watches tracked like stocks: brand indexes, model tickers and price history.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <header className="border-b border-line bg-ink/90 backdrop-blur sticky top-0 z-20">
          <div className="mx-auto max-w-7xl px-4 h-14 flex items-center gap-4 sm:gap-6">
            <Link href="/" className="font-semibold tracking-[0.2em] text-gold">
              PINSTACK
            </Link>
            <nav className="flex gap-3 sm:gap-5 text-sm text-zinc-400 whitespace-nowrap">
              <Link href="/" className="hover:text-zinc-100">Markets</Link>
              <Link href="/watches" className="hover:text-zinc-100">Watches</Link>
              <Link href="/methodology" className="hover:text-zinc-100 hidden sm:inline">Methodology</Link>
            </nav>
            <a href={STORE_ORIGIN} className="ml-auto text-sm text-zinc-400 hover:text-zinc-100 whitespace-nowrap">
              <span className="hidden sm:inline">Shop </span>Chrono Candy ↗
            </a>
          </div>
        </header>
        <Suspense fallback={<div className="h-8 border-b border-line bg-panel" />}>
          <TickerTape />
        </Suspense>
        <main className="mx-auto w-full max-w-7xl px-4 py-6 flex-1">{children}</main>
        <footer className="border-t border-line text-xs text-zinc-500">
          <div className="mx-auto max-w-7xl px-4 py-6 flex flex-wrap gap-x-6 gap-y-2 justify-between">
            <span>Values are estimates from retail list prices and completed sales. Not offers to buy or sell; no trading.</span>
            <a href="https://www.tradingview.com/" className="hover:text-zinc-300">Charts by TradingView Lightweight Charts™</a>
          </div>
        </footer>
      </body>
    </html>
  );
}
