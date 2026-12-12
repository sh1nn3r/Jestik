/**
 * Loads the catalog (and, with --sample, the generated sample retail prices and
 * sales) into Supabase. Run after applying supabase/migrations.
 *
 *   npx tsx --env-file=.env.local scripts/seed.ts            # brands + models only
 *   npx tsx --env-file=.env.local scripts/seed.ts --sample   # plus sample prices & sales
 */
import { createClient } from "@supabase/supabase-js";
import { BRANDS, CATALOG } from "../src/lib/catalog";
import { buildSampleMarket } from "../src/lib/sample-data";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (see .env.example).");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });

async function upsert(table: string, rows: object[], onConflict: string) {
  for (let i = 0; i < rows.length; i += 500) {
    const { error } = await db.from(table).upsert(rows.slice(i, i + 500), { onConflict });
    if (error) throw new Error(`${table}: ${error.message}`);
  }
  console.log(`${table}: ${rows.length} rows`);
}

async function main() {
  await upsert("brands", BRANDS, "slug");
  await upsert(
    "models",
    CATALOG.map((m) => ({
      ticker: m.ticker,
      brand: m.brand,
      reference: m.reference,
      family: m.family,
      name: m.name,
      store_handle: m.storeHandle,
    })),
    "ticker",
  );

  if (process.argv.includes("--sample")) {
    const sample = buildSampleMarket();
    await upsert("retail_prices", sample.retail, "ticker,effective");
    await upsert(
      "sales",
      sample.sales.map((s, i) => ({ ticker: s.ticker, sold_on: s.date, price: s.price, order_ref: `sample-${i}` })),
      "ticker,sold_on,price,order_ref",
    );
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
