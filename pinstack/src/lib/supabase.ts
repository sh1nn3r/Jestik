import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { MarketInput } from "./types";
import { toDay } from "./dates";

/**
 * Server-only Supabase access. Your sales table is private (RLS blocks the anon
 * key), so the site reads with the service role key on the server and only ever
 * sends computed values to the browser.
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
  const [brands, models, retail, sales] = await Promise.all([
    all<{ slug: string; name: string; symbol: string; color: string }>(client, "brands", "slug,name,symbol,color"),
    all<{ ticker: string; brand: string; reference: string; family: string; name: string; store_handle: string | null }>(
      client,
      "models",
      "ticker,brand,reference,family,name,store_handle",
    ),
    all<{ ticker: string; effective: string; price: number }>(client, "retail_prices", "ticker,effective,price"),
    all<{ ticker: string; sold_on: string; price: number }>(client, "sales", "ticker,sold_on,price"),
  ]);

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
    sales: sales.map((s) => ({ ticker: s.ticker, date: s.sold_on, price: Number(s.price) })),
    // Values run to your most recent sale; until the next one arrives nothing new is known.
    asOf: sales.reduce((max, s) => (s.sold_on > max ? s.sold_on : max), "") || toDay(new Date()),
    source: "supabase",
  };
}
