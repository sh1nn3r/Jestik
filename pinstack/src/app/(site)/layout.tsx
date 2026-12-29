import Link from "next/link";
import { DM_Sans } from "next/font/google";
import { STORE_ORIGIN } from "@/lib/catalog";
import { SITE } from "@/lib/site";

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm" });

const NAV = [
  { href: "/value", label: "Value your watch" },
  { href: "/prices", label: "Prices" },
  { href: "/market", label: "Market update" },
  { href: "/sell", label: "Sell & consign" },
];

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`site ${dmSans.variable} min-h-screen flex flex-col`} style={{ fontFamily: "var(--font-dm), ui-sans-serif, system-ui, sans-serif" }}>
      <header className="sticky top-0 z-30 border-b border-cc-border bg-cc-bg/90 backdrop-blur">
        <div className="mx-auto max-w-6xl px-5 h-16 flex items-center gap-8">
          <Link href="/" className="text-lg font-semibold tracking-tight text-cc-primary">
            {SITE.name}
          </Link>
          <nav className="hidden md:flex gap-6 text-sm text-cc-muted">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="hover:text-cc-fg">{n.label}</Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <Link href="/terminal" className="hidden sm:inline text-sm text-cc-muted hover:text-cc-fg">Market terminal</Link>
            <Link href="/value" className="rounded-full bg-cc-primary px-4 py-2 text-sm font-medium text-white hover:bg-cc-primary-hover">
              Get a valuation
            </Link>
          </div>
        </div>
        <nav className="md:hidden flex gap-5 overflow-x-auto px-5 pb-3 text-sm text-cc-muted whitespace-nowrap">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="hover:text-cc-fg">{n.label}</Link>
          ))}
        </nav>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-cc-border bg-cc-secondary/60">
        <div className="mx-auto max-w-6xl px-5 py-10 grid gap-8 sm:grid-cols-3 text-sm">
          <div>
            <p className="font-semibold text-cc-primary">{SITE.name}</p>
            <p className="mt-2 text-cc-muted">{SITE.tagline}. Prices are estimates from completed sales and dealer market data, not offers.</p>
          </div>
          <div className="flex flex-col gap-2 text-cc-muted">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="hover:text-cc-fg">{n.label}</Link>
            ))}
          </div>
          <div className="flex flex-col gap-2 text-cc-muted">
            <Link href="/terminal" className="hover:text-cc-fg">Market terminal</Link>
            <a href={STORE_ORIGIN} className="hover:text-cc-fg">Shop at Chrono Candy ↗</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
