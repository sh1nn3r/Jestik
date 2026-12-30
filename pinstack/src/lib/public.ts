import "server-only";
import { DIAL } from "./catalog";
import { getDealerPrices, normRef, type DealerRow } from "./dealer";
import { getBrand, getMarket } from "./market";
import { PRICE_MARKUP_PCT } from "./site";
import type { Change, Market, ModelView, Point } from "./types";

const k = 1 + PRICE_MARKUP_PCT / 100;
const scale = (pts: Point[]) => (k === 1 ? pts : pts.map((p) => ({ time: p.time, value: p.value * k })));

/** A model as the public sees it: every price carries the configured markup. Percent moves are unchanged. */
export function publicModel(v: ModelView): ModelView {
  if (k === 1) return v;
  return {
    ...v,
    series: scale(v.series),
    sales: v.sales.map((s) => ({ ...s, price: s.price * k })),
    quote: {
      ...v.quote,
      last: v.quote.last * k,
      high52: v.quote.high52 * k,
      low52: v.quote.low52 * k,
      d1: { ...v.quote.d1, abs: v.quote.d1.abs * k },
      w1: { ...v.quote.w1, abs: v.quote.w1.abs * k },
      m1: { ...v.quote.m1, abs: v.quote.m1.abs * k },
      ytd: { ...v.quote.ytd, abs: v.quote.ytd.abs * k },
      y1: { ...v.quote.y1, abs: v.quote.y1.abs * k },
      premiumPct: v.quote.retail ? (v.quote.last * k / v.quote.retail - 1) * 100 : null,
    },
  };
}

/** Fewest recent dealer asks we will price a watch from. */
export const MIN_DEALER_ASKS = 5;

/**
 * Re-bases a model on the median recent dealer ask: the headline price becomes that median,
 * the chart's last point moves to it, and every change is measured against it.
 */
function withDealer(v: ModelView, d: DealerRow): ModelView {
  const last = d.median;
  const old = v.quote.last;
  const move = (c: Change): Change => {
    const base = old - c.abs;
    return base > 0 ? { abs: last - base, pct: (last / base - 1) * 100 } : c;
  };
  const series = v.series.length ? [...v.series.slice(0, -1), { ...v.series[v.series.length - 1], value: last }] : v.series;
  return {
    ...v,
    series,
    dealer: { n: d.n, median: d.median, low: d.low, high: d.high, newest: d.newest },
    quote: {
      ...v.quote,
      last,
      high52: Math.max(v.quote.high52, last),
      low52: Math.min(v.quote.low52 || last, last),
      d1: move(v.quote.d1), w1: move(v.quote.w1), m1: move(v.quote.m1), ytd: move(v.quote.ytd), y1: move(v.quote.y1),
      premiumPct: v.quote.retail ? (last / v.quote.retail - 1) * 100 : null,
    },
  };
}

/** The all-years, all-sets dealer summary for a listing (and its dial, if it is one). */
export function dealerFor(v: ModelView, rows: DealerRow[]) {
  const ref = normRef(v.model.reference);
  const dial = DIAL[v.model.ticker] ?? "";
  return rows.find((r) => normRef(r.reference) === ref && r.dial === dial && r.year === "" && r.tier === "" && r.n >= MIN_DEALER_ASKS);
}

export async function getPublicMarket(): Promise<Market> {
  const [m, dealer] = await Promise.all([getMarket(), getDealerPrices()]);
  return {
    ...m,
    models: m.models.map((v) => {
      const d = dealerFor(v, dealer);
      const pub = publicModel(d ? withDealer(v, d) : v);
      return d ? { ...pub, dealer: { ...d, median: d.median * k, low: d.low * k, high: d.high * k } } : pub;
    }),
  };
}

/** Typical spread either side of the estimate, wider when a reference trades rarely. */
export function spreadFor(v: ModelView) {
  return v.sales90d >= 4 ? 0.04 : v.sales90d >= 1 ? 0.06 : 0.09;
}

export function topMovers(models: ModelView[], key: "m1" | "y1" = "m1", n = 5) {
  const live = models.filter((m) => m.sales.length > 0);
  const sorted = [...live].sort((a, b) => b.quote[key].pct - a.quote[key].pct);
  return { up: sorted.slice(0, n).filter((m) => m.quote[key].pct > 0), down: sorted.reverse().slice(0, n).filter((m) => m.quote[key].pct < 0) };
}

export interface SearchItem {
  ticker: string;
  brand: string;
  name: string;
  reference: string;
  price: number;
  image: string | null;
}

export function searchIndex(market: Market, images: Record<string, string[]>): SearchItem[] {
  return market.models
    .filter((m) => m.quote.last > 0)
    .map((m) => ({
      ticker: m.model.ticker,
      brand: m.brand.name,
      name: m.model.name,
      reference: m.model.reference,
      price: Math.round(m.quote.last),
      image: images[m.model.ticker]?.[0] ?? null,
    }));
}

export interface Activity {
  ticker: string;
  label: string;
  price: number;
  date: string;
}

/** Latest completed sales across the market, newest first, for the activity strip. */
export function recentActivity(market: Market, n = 24): Activity[] {
  return market.models
    .flatMap((m) => m.sales.map((s) => ({ ticker: m.model.ticker, label: `${m.brand.name} ${m.model.name}`, price: Math.round(s.price), date: s.date })))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, n);
}

export async function getPublicModel(ticker: string) {
  const market = await getPublicMarket();
  return { market, view: market.models.find((m) => m.model.ticker === ticker.toUpperCase()) ?? null };
}

export async function getPublicBrand(slug: string) {
  const [{ index, models }, market] = await Promise.all([getBrand(slug), getPublicMarket()]);
  const pub = new Map(market.models.map((m) => [m.model.ticker, m]));
  return { index, models: models.map((m) => pub.get(m.model.ticker) ?? m) };
}
