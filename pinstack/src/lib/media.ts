import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { CATALOG, STORE_ORIGIN } from "./catalog";

const MEDIA = (process.env.NEXT_PUBLIC_MEDIA_BASE ?? "https://nyyhlmenmsmvmzdowtpp.supabase.co/storage/v1/object/public/site/img").replace(/\/$/, "");

/** A site image from the public `site` bucket. */
export const img = (name: string) => `${MEDIA}/${name}`;

const CARDS = new Set(["rolex", "patek-philippe", "audemars-piguet", "omega", "cartier", "panerai", "richard-mille", "tudor", "vacheron-constantin"]);
const CINE: Record<string, string> = { "audemars-piguet": "cine-ap.jpg", cartier: "cine-cartier.jpg", omega: "cine-omega.jpg", panerai: "cine-panerai.jpg", "vacheron-constantin": "cine-vc.jpg" };
const BANNER: Record<string, string> = { rolex: "vs-daytona-116500ln-126500ln.jpg", "patek-philippe": "hero-5711.jpg", tudor: "vs-tudor.jpg" };

export const brandCard = (slug: string) => (CARDS.has(slug) ? img(`card-${slug}.jpg`) : null);
export const brandBanner = (slug: string) => img(CINE[slug] ?? BANNER[slug] ?? "hero-travertine.jpg");

/**
 * Product photos for each reference, read from its Chrono Candy listing. Cached for a day;
 * a reference without a listing (or a listing that fails to load) simply has no photos.
 */
export async function getProductImages(): Promise<Record<string, string[]>> {
  "use cache";
  cacheLife("days");
  cacheTag("product-images");
  const entries = await Promise.all(
    CATALOG.filter((c) => c.storeHandle).map(async (c) => {
      try {
        const res = await fetch(`${STORE_ORIGIN}/products/${c.storeHandle}.json`, { signal: AbortSignal.timeout(8000) });
        if (!res.ok) return [c.ticker, []] as const;
        const data = (await res.json()) as { product?: { images?: { src: string }[] } };
        return [c.ticker, (data.product?.images ?? []).map((i) => i.src).slice(0, 6)] as const;
      } catch {
        return [c.ticker, []] as const;
      }
    }),
  );
  return Object.fromEntries(entries);
}
