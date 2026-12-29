import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { supabaseServer } from "./supabase";

export interface DealerRow {
  reference: string;
  dial: string;
  year: string;
  tier: string;
  n: number;
  median: number;
  low: number;
  high: number;
  newest: string | null;
}

export const normRef = (r: string) => r.toUpperCase().replace(/[^A-Z0-9]/g, "");

/**
 * Summaries of recent dealer asking prices, synced nightly from Ask Chris. Only medians,
 * ranges and counts: no dealer, message or contact details ever reach this table.
 */
export async function getDealerPrices(): Promise<DealerRow[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("dealer");
  const db = supabaseServer();
  if (!db) return [];
  const { data, error } = await db.from("dealer_prices").select("reference,dial,year,tier,n,median,low,high,newest");
  if (error) {
    console.error("dealer_prices", error.message);
    return [];
  }
  return (data ?? []).map((r) => ({ ...r, median: Number(r.median), low: Number(r.low), high: Number(r.high) }));
}
