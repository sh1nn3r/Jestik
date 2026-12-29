import "server-only";
import { getMarket } from "./market";
import { PRICE_MARKUP_PCT } from "./site";
import type { Market, ModelView, Point } from "./types";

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

export async function getPublicMarket(): Promise<Market> {
  const m = await getMarket();
  return { ...m, models: m.models.map(publicModel) };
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
