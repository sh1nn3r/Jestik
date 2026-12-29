import Link from "next/link";
import { DM_Sans, Fraunces } from "next/font/google";
import Header from "@/components/site/Header";
import { STORE_ORIGIN } from "@/lib/catalog";
import { getProductImages } from "@/lib/media";
import { getPublicMarket, searchIndex } from "@/lib/public";
import { SITE } from "@/lib/site";

const sans = DM_Sans({ subsets: ["latin"], variable: "--font-dm" });
const display = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", axes: ["opsz"] });

const FOOT = [
  { title: "Market", links: [["Prices", "/prices"], ["Brands", "/brands"], ["Market report", "/market"], ["Compare", "/compare"], ["Market terminal", "/terminal"]] },
  { title: "Owners", links: [["Value my watch", "/value"], ["Sell or consign", "/sell"], ["Price alerts", "/watchlist"], ["Buyer's guides", "/guides"]] },
  { title: "Company", links: [["About & methodology", "/about"], ["FAQ", "/faq"], ["Contact", "/contact"]] },
];

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [market, images] = await Promise.all([getPublicMarket(), getProductImages()]);
  const items = searchIndex(market, images);
  return (
    <div className={`site ${sans.variable} ${display.variable} min-h-screen flex flex-col font-sans`}>
      <Header items={items} name={SITE.name} />
      <main className="flex-1">{children}</main>
      <footer className="bg-cc-primary text-white/80">
        <div className="mx-auto max-w-7xl px-5 py-16 grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <p className="font-display text-2xl text-white">{SITE.name}</p>
            <p className="mt-3 max-w-sm text-sm text-white/60">
              Live prices, free valuations and market reports for Rolex, Patek Philippe, Audemars Piguet, Omega and more, built on completed sales.
            </p>
            <a href={STORE_ORIGIN} className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm text-white hover:bg-white/10">
              Shop at Chrono Candy ↗
            </a>
          </div>
          {FOOT.map((col) => (
            <div key={col.title}>
              <p className="text-xs font-medium uppercase tracking-widest text-white/40">{col.title}</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.links.map(([label, href]) => (
                  <li key={href}><Link href={href} className="hover:text-white">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto max-w-7xl px-5 py-6 flex flex-wrap justify-between gap-3 text-xs text-white/40">
            <span>© {new Date(market.asOf).getUTCFullYear()} {SITE.name}. Prices are estimates from completed sales and dealer market data, not offers to buy or sell.</span>
            <span>Data as of {market.asOf}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
