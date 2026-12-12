# Pinstack — the watch market exchange

Luxury watches tracked like stocks. Each brand gets an index (RLX, PP, AP, HUB, RM, VC, OMG, CAR), there is a composite
(PINX), and every reference has a ticker page with a price chart, its premium to retail and a link to the matching
listing on [Chrono Candy](https://chronocandy.com). Values only: no trading.

**Stack:** Next.js 16 (App Router, Cache Components) · Supabase (Postgres) · TradingView Lightweight Charts v5 · Vercel.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

With no Supabase keys the site runs on built-in sample data: 24 models, two years of retail prices and ~870
generated sales. A banner on the home page says so.

## Pages

| Route | What it shows |
| --- | --- |
| `/` | PINX composite chart, brand index cards, top movers and decliners, biggest premiums |
| `/brands/[brand]` | Brand index chart, stats, constituents |
| `/watch/[ticker]` | Ticker page: value chart with retail line and sale dots, stats, **View on Chrono Candy** |
| `/watches` | Every tracked model by brand |
| `/methodology` | How values and indexes are calculated |
| `POST /api/revalidate` | Refreshes all pages after a data import (`Authorization: Bearer $REVALIDATE_SECRET`) |

## How values are calculated

All logic is in `src/lib/pricing.ts`.

- **Model value**: a smoothed (Gaussian-kernel, geometric) average of your sale prices around each day. The window adapts
  to how often a reference sells, from 10 days for busy references up to 45 days for rare ones. The series starts on a
  model's first sale; a model with no sales is shown at retail.
- **Premium to retail**: value ÷ current retail list price − 1.
- **Brand index**: equal-weighted average return of the brand's models, rebased to 1,000.
- **PINX**: equal-weighted average of the brand indexes.

## Connect Supabase

1. Create a project and run `supabase/migrations/20261212000000_init.sql` (SQL editor or `supabase db push`).
2. Copy `.env.example` to `.env.local` and fill in `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
3. `npm run seed` loads brands and models. `npm run seed -- --sample` also loads the sample prices and sales.
4. Add your real data:
   - `retail_prices (ticker, effective, price)`: one row per list price change.
   - `sales (ticker, sold_on, price, order_ref)`: your completed sales.

The `sales` table has row level security with no read policy, so the anon key can't read your sale prices. The site
reads with the service role key on the server only, and the browser receives computed values plus sale dates and prices
for the chart dots. To hide individual sales, drop the `sales` prop from `PriceChart` in `src/app/watch/[ticker]/page.tsx`.

## Add a watch

Add a row to `models` (and at least one `retail_prices` row). For sample mode, add an entry to `CATALOG` in
`src/lib/catalog.ts`; `storeHandle` is the Shopify product handle on chronocandy.com, or `null` to link to a store search
(Hublot does this for now, since none are stocked).

## Deploy on Vercel

Import the repo, set **Root Directory** to `pinstack`, and add the variables from `.env.example`. Pages are prerendered
and cached for an hour (`cacheLife("hours")` in `src/lib/market.ts`); call `/api/revalidate` to refresh sooner.
