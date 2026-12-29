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

/** A family-level photo used when the store has no listing for the exact reference. */
const FAMILY: [RegExp, string][] = [
  [/GMT-Master/i, "vs-gmt.jpg"],
  [/Submariner/i, "vs-submariner-124060-126610ln.jpg"],
  [/Daytona/i, "vs-daytona-116500ln-126500ln.jpg"],
  [/Day-Date/i, "vs-daydate.jpg"],
  [/Datejust/i, "vs-dj41.jpg"],
  [/Explorer/i, "vs-exp2.jpg"],
  [/Royal Oak Offshore/i, "hero-3.jpg"],
  [/Royal Oak/i, "card-audemars-piguet.jpg"],
  [/Nautilus/i, "hero-5711.jpg"],
  [/Aquanaut/i, "vs-aqua.jpg"],
  [/Speedmaster/i, "vs-speedy.jpg"],
  [/Black Bay|Tudor/i, "vs-tudor.jpg"],
];

export function isRepresentative(url: string) {
  return url.startsWith(MEDIA);
}

function familyImage(c: (typeof CATALOG)[number]): string | null {
  const hit = FAMILY.find(([re]) => re.test(c.family) || re.test(c.name));
  if (hit) return img(hit[1]);
  return brandCard(c.brand);
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

async function listingImages(handle: string): Promise<string[]> {
  try {
    const res = await fetch(`${STORE_ORIGIN}/products/${handle}.json`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return [];
    const data = (await res.json()) as { product?: { images?: { src: string }[] } };
    return (data.product?.images ?? []).map((i) => i.src).slice(0, 6);
  } catch {
    return [];
  }
}

/** Store search, accepting only products whose title or handle carries the exact reference. */
async function searchImages(reference: string): Promise<string[]> {
  const ref = norm(reference.split(".")[0].replace(/\/.*/, ""));
  if (ref.length < 4) return [];
  try {
    const url = `${STORE_ORIGIN}/search/suggest.json?q=${encodeURIComponent(reference.split(".")[0])}&resources[type]=product&resources[limit]=5`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return [];
    const data = (await res.json()) as { resources?: { results?: { products?: { title: string; handle: string; image?: string }[] } } };
    const hit = (data.resources?.results?.products ?? []).find((p) => p.image && (norm(p.title).includes(ref) || norm(p.handle).includes(ref)));
    return hit ? listingImages(hit.handle) : [];
  } catch {
    return [];
  }
}

/**
 * Photos for each reference: its Chrono Candy listing, else a store search for the exact
 * reference, else a representative family photo. Cached for a day.
 */
export async function getProductImages(): Promise<Record<string, string[]>> {
  "use cache";
  cacheLife("days");
  cacheTag("product-images");
  const entries = await Promise.all(
    CATALOG.map(async (c) => {
      let photos = c.storeHandle ? await listingImages(c.storeHandle) : [];
      if (!photos.length) photos = await searchImages(c.reference);
      if (!photos.length) {
        const f = familyImage(c);
        if (f) photos = [f];
      }
      return [c.ticker, photos] as const;
    }),
  );
  return Object.fromEntries(entries);
}
