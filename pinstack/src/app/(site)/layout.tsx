import Link from "next/link";
import { DM_Sans } from "next/font/google";
import Header, { Logo } from "@/components/site/Header";
import { STORE_ORIGIN } from "@/lib/catalog";
import { getProductImages } from "@/lib/media";
import { getPublicMarket, recentActivity, searchIndex } from "@/lib/public";
import { SITE } from "@/lib/site";

const sans = DM_Sans({ subsets: ["latin"], variable: "--font-dm" });


const FOOT = [
  { title: "Market", links: [["Prices", "/prices"], ["Brands", "/brands"], ["Market report", "/market"], ["Compare", "/compare"], ["Market terminal", "/terminal"]] },
  { title: "Owners", links: [["Value my watch", "/value"], ["Sell or consign", "/sell"], ["Price alerts", "/watchlist"], ["Buyer's guides", "/guides"]] },
  { title: "Company", links: [["About & methodology", "/about"], ["FAQ", "/faq"], ["Contact", "/contact"]] },
];

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [market, images] = await Promise.all([getPublicMarket(), getProductImages()]);
  const items = searchIndex(market, images);
  return (
    <div className={`site ${sans.variable} min-h-screen flex flex-col font-sans`}>
      <Header items={items} name={SITE.name} activity={recentActivity(market)} asOf={market.asOf} />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-cc-border bg-white text-cc-muted">
        <div className="mx-auto max-w-[1320px] px-5 py-16 grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo name={SITE.name} className="text-cc-fg" />
            <p className="mt-3 max-w-sm text-sm">
              Live prices, free valuations and market reports for Rolex, Patek Philippe, Audemars Piguet, Omega and more, built on completed sales.
            </p>
            <a href={STORE_ORIGIN} className="mt-6 inline-flex items-center gap-2 rounded-full border border-cc-border px-4 py-2 text-sm text-cc-fg hover:border-cc-fg/30">
              Shop at Chrono Candy ↗
            </a>
          </div>
          {FOOT.map((col) => (
            <div key={col.title}>
              <p className="text-xs font-medium uppercase tracking-widest text-cc-fg">{col.title}</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.links.map(([label, href]) => (
                  <li key={href}><Link href={href} className="hover:text-cc-fg">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-cc-border">
          <div className="mx-auto max-w-[1320px] px-5 py-6 flex flex-wrap justify-between gap-3 text-xs">
            <span>© {new Date(market.asOf).getUTCFullYear()} {SITE.name}. Prices are estimates from completed sales and dealer market data, not offers to buy or sell.</span>
            <span>Data as of {market.asOf}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
