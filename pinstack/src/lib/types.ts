/** A calendar day as YYYY-MM-DD (UTC). Lightweight Charts accepts this format directly. */
export type Day = string;

export interface Brand {
  slug: string; // "rolex"
  name: string; // "Rolex"
  symbol: string; // index ticker, e.g. "RLX"
  color: string; // accent used on cards
}

export interface WatchModel {
  ticker: string; // "RLX-126610LN" — URL slug and display ticker
  brand: string; // Brand.slug
  reference: string; // "126610LN"
  family: string; // "Submariner Date"
  name: string; // "Submariner Date 41 Black"
  /** Product handle on chronocandy.com, or null to fall back to a store search. */
  storeHandle: string | null;
}

/** A list (MSRP) price that takes effect on `effective` and holds until the next one. */
export interface RetailPrice {
  ticker: string;
  effective: Day;
  price: number;
}

/** One of your own completed sales. */
export interface Sale {
  ticker: string;
  date: Day;
  price: number;
}

export interface MarketInput {
  brands: Brand[];
  models: WatchModel[];
  retail: RetailPrice[];
  sales: Sale[];
  /** Last day the series runs to. */
  asOf: Day;
  source: "sample" | "supabase";
}

export interface Point {
  time: Day;
  value: number;
}

export interface Change {
  abs: number;
  pct: number;
}

export interface Quote {
  last: number;
  retail: number | null; // null when no list price is on file
  premiumPct: number | null; // last vs. current retail
  d1: Change;
  w1: Change;
  m1: Change;
  ytd: Change;
  y1: Change;
  high52: number;
  low52: number;
}

export interface ModelView {
  model: WatchModel;
  brand: Brand;
  series: Point[]; // daily market value
  retailSeries: Point[]; // daily retail (step); empty without list prices
  sales: Sale[];
  quote: Quote;
  sales90d: number;
  /** Recent dealer asking prices behind the headline price, when there are enough. */
  dealer?: DealerQuote;
}

export interface DealerQuote {
  n: number;
  median: number;
  low: number;
  high: number;
  newest: string | null;
}

export interface IndexView {
  symbol: string;
  name: string;
  brand: Brand | null; // null = composite
  series: Point[];
  quote: Omit<Quote, "retail" | "premiumPct">;
  constituents: string[]; // tickers
}

export interface Market {
  asOf: Day;
  source: MarketInput["source"];
  brands: Brand[];
  models: ModelView[];
  composite: IndexView;
  indexes: IndexView[];
}
