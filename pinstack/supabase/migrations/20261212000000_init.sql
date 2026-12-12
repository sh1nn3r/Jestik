-- Pinstack schema: catalog, retail list prices, and your own completed sales.
-- Values and indexes are computed by the app from these rows.

create table if not exists public.brands (
  slug        text primary key,
  name        text not null,
  symbol      text not null unique,          -- index ticker, e.g. RLX
  color       text not null default '#9aa4b2'
);

create table if not exists public.models (
  ticker        text primary key,              -- e.g. RLX-126610LN (also the URL)
  brand         text not null references public.brands(slug) on update cascade,
  reference     text not null,
  family        text not null,
  name          text not null,
  store_handle  text,                          -- chronocandy.com/products/<handle>; null = store search
  created_at    timestamptz not null default now()
);
create index if not exists models_brand_idx on public.models(brand);

-- A list price holds from `effective` until the next row for the same model.
create table if not exists public.retail_prices (
  ticker     text not null references public.models(ticker) on update cascade on delete cascade,
  effective  date not null,
  price      numeric(12,2) not null check (price > 0),
  primary key (ticker, effective)
);

-- Your own sales. Private: only the server (service role) can read them.
create table if not exists public.sales (
  id          bigint generated always as identity primary key,
  ticker      text not null references public.models(ticker) on update cascade on delete cascade,
  sold_on     date not null,
  price       numeric(12,2) not null check (price > 0),
  order_ref   text,                            -- e.g. Shopify order name, for de-duplication
  created_at  timestamptz not null default now(),
  unique (ticker, sold_on, price, order_ref)
);
create index if not exists sales_ticker_date_idx on public.sales(ticker, sold_on);

-- Row level security: catalog and retail are public read; sales are not readable
-- with the anon key at all. The site reads everything server-side with the service role.
alter table public.brands        enable row level security;
alter table public.models        enable row level security;
alter table public.retail_prices enable row level security;
alter table public.sales         enable row level security;

drop policy if exists "public read brands" on public.brands;
create policy "public read brands" on public.brands for select using (true);
drop policy if exists "public read models" on public.models;
create policy "public read models" on public.models for select using (true);
drop policy if exists "public read retail" on public.retail_prices;
create policy "public read retail" on public.retail_prices for select using (true);
-- (no policy on sales = no anon/authenticated access)
