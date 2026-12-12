import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { computeMarket } from "./pricing";
import { buildSampleMarket } from "./sample-data";
import { loadFromSupabase, supabaseServer } from "./supabase";
import type { Market } from "./types";

/**
 * Loads the whole market once per cache period: from Supabase when
 * SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set, otherwise sample data.
 * Call revalidateTag("market") after importing new sales to refresh sooner.
 */
export async function getMarket(): Promise<Market> {
  "use cache";
  cacheLife("hours");
  cacheTag("market");

  const client = supabaseServer();
  const input = client ? await loadFromSupabase(client) : buildSampleMarket();
  return computeMarket(input);
}

export async function getModel(ticker: string) {
  const market = await getMarket();
  return { market, view: market.models.find((m) => m.model.ticker === ticker.toUpperCase()) ?? null };
}

export async function getBrand(slug: string) {
  const market = await getMarket();
  const index = market.indexes.find((ix) => ix.brand?.slug === slug) ?? null;
  const models = market.models.filter((m) => m.brand.slug === slug);
  return { market, index, models };
}
