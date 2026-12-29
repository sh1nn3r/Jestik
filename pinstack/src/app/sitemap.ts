import type { MetadataRoute } from "next";
import { GUIDES } from "@/lib/content";
import { getPublicMarket } from "@/lib/public";

const BASE = process.env.SITE_URL ?? "https://pinstack.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const market = await getPublicMarket();
  const priced = market.models.filter((m) => m.quote.last > 0);
  const brands = market.brands.filter((b) => priced.some((m) => m.brand.slug === b.slug));
  const pages = ["", "/value", "/prices", "/brands", "/market", "/compare", "/guides", "/sell", "/about", "/faq", "/contact"];
  return [
    ...pages.map((p) => ({ url: `${BASE}${p}`, changeFrequency: "daily" as const, priority: p === "" ? 1 : 0.8 })),
    ...brands.map((b) => ({ url: `${BASE}/brands/${b.slug}`, changeFrequency: "daily" as const, priority: 0.7 })),
    ...priced.map((m) => ({ url: `${BASE}/prices/${m.model.ticker}`, changeFrequency: "daily" as const, priority: 0.7 })),
    ...GUIDES.map((g) => ({ url: `${BASE}/guides/${g.slug}`, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
