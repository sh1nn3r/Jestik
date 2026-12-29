import type { Metadata } from "next";
import { Kicker } from "@/components/site/bits";
import WatchlistView from "@/components/site/WatchlistView";
import { getProductImages } from "@/lib/media";
import { getPublicMarket, searchIndex } from "@/lib/public";

export const metadata: Metadata = { title: "Watchlist", robots: { index: false } };

export default async function WatchlistPage() {
  const [market, images] = await Promise.all([getPublicMarket(), getProductImages()]);
  const y1 = new Map(market.models.map((m) => [m.model.ticker, m.quote.y1.pct]));
  const items = searchIndex(market, images).map((i) => ({ ...i, y1: y1.get(i.ticker) ?? 0 }));
  return (
    <div className="mx-auto max-w-4xl px-5 py-14">
      <Kicker>Your watchlist</Kicker>
      <h1 className="mt-2 mb-8 text-4xl sm:text-5xl">Watches you follow</h1>
      <WatchlistView items={items} />
    </div>
  );
}
