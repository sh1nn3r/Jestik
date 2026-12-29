import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { CATALOG, DIAL, STORE_ORIGIN } from "./catalog";
import { getUploadedPhotos } from "./photos";

const MEDIA = (process.env.NEXT_PUBLIC_MEDIA_BASE ?? "https://nyyhlmenmsmvmzdowtpp.supabase.co/storage/v1/object/public/site/img").replace(/\/$/, "");

/** A site image from the public `site` bucket. */
export const img = (name: string) => `${MEDIA}/${name}`;

const CARDS = new Set(["rolex", "patek-philippe", "audemars-piguet", "omega", "cartier", "panerai", "richard-mille", "tudor", "vacheron-constantin"]);
const CINE: Record<string, string> = { "audemars-piguet": "cine-ap.jpg", cartier: "cine-cartier.jpg", omega: "cine-omega.jpg", panerai: "cine-panerai.jpg", "vacheron-constantin": "cine-vc.jpg" };
const BANNER: Record<string, string> = { "patek-philippe": "hero-5711.jpg" };

export const brandCard = (slug: string) => (CARDS.has(slug) ? img(`card-${slug}.jpg`) : null);
export const brandBanner = (slug: string) => {
  const f = CINE[slug] ?? BANNER[slug] ?? (CARDS.has(slug) ? `card-${slug}.jpg` : null);
  return f ? img(f) : null;
};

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
 * Photos for each reference: its Chrono Candy listing, else a store listing whose title or
 * handle carries the exact reference. Never a stand-in: no match means no photo. Cached for a day.
 */
export async function getProductImages(): Promise<Record<string, string[]>> {
  const [uploaded, store] = await Promise.all([getUploadedPhotos(), getStoreImages()]);
  const out: Record<string, string[]> = {};
  for (const t of new Set([...Object.keys(store), ...Object.keys(uploaded)])) {
    out[t] = [...(uploaded[t] ?? []).map((p) => p.url), ...(store[t] ?? [])].slice(0, 8);
  }
  return out;
}

/** Photos from the store only. Uploaded photos (see getUploadedPhotos) take precedence. */
export async function getStoreImages(): Promise<Record<string, string[]>> {
  "use cache";
  cacheLife("days");
  cacheTag("product-images");
  const entries = await Promise.all(
    CATALOG.map(async (c) => {
      let photos = c.storeHandle ? await listingImages(c.storeHandle) : [];
      if (!photos.length && !DIAL[c.ticker]) photos = await searchImages(c.reference);
      return [c.ticker, photos] as const;
    }),
  );
  return Object.fromEntries(entries);
}
