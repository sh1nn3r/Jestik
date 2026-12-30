import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { MarketInput } from "./types";
import { DIAL } from "./catalog";
import { toDay } from "./dates";

/**
 * Server-only Supabase access. Every table is private (RLS blocks the anon key), so
 * the site reads with the service role key on the server and only ever sends
 * computed values to the browser.
 */
export function supabaseServer(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

async function all<T>(client: SupabaseClient, table: string, columns: string): Promise<T[]> {
  const pageSize = 1000;
  const rows: T[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await client.from(table).select(columns).range(from, from + pageSize - 1);
    if (error) throw new Error(`Supabase ${table}: ${error.message}`);
    rows.push(...((data ?? []) as T[]));
    if (!data || data.length < pageSize) return rows;
  }
}

export async function loadFromSupabase(client: SupabaseClient): Promise<MarketInput> {
  const [brands, models, retail, daily] = await Promise.all([
    all<{ slug: string; name: string; symbol: string; color: string }>(client, "brands", "slug,name,symbol,color"),
    all<{ ticker: string; brand: string; reference: string; family: string; name: string; store_handle: string | null }>(
      client,
      "models",
      "ticker,brand,reference,family,name,store_handle",
    ),
    all<{ ticker: string; effective: string; price: number }>(client, "retail_prices", "ticker,effective,price"),
    all<{ reference: string; dial: string; day: string; median: number }>(client, "dealer_daily", "reference,dial,day,median"),
  ]);

  // Prices come only from Ask Chris's wholesale feed: one point per reference (and dial) per
  // day, the median dealer ask that day. A listing that is one dial of a reference uses that
  // dial's medians; any other listing uses the all-dials medians.
  const norm = (r: string) => r.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const byKey = new Map<string, { day: string; median: number }[]>();
  for (const d of daily) {
    const key = `${norm(d.reference)}|${d.dial ?? ""}`;
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key)!.push({ day: d.day, median: Number(d.median) });
  }
  const sales = models.flatMap((m) =>
    (byKey.get(`${norm(m.reference)}|${DIAL[m.ticker] ?? ""}`) ?? []).map((d) => ({ ticker: m.ticker, date: d.day, price: d.median })),
  );

  return {
    brands,
    models: models.map((m) => ({
      ticker: m.ticker,
      brand: m.brand,
      reference: m.reference,
      family: m.family,
      name: m.name,
      storeHandle: m.store_handle,
    })),
    retail: retail.map((r) => ({ ticker: r.ticker, effective: r.effective, price: Number(r.price) })),
    sales,
    // Values run to the latest day of dealer data.
    asOf: sales.reduce((max, s) => (s.date > max ? s.date : max), "") || toDay(new Date()),
    source: "supabase",
  };
}
