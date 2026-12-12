import { addDays, dayRange, daysBetween } from "./dates";
import type {
  Brand,
  Change,
  Day,
  IndexView,
  Market,
  MarketInput,
  ModelView,
  Point,
  Quote,
  RetailPrice,
  Sale,
} from "./types";

/**
 * How Pinstack prices a watch
 * ---------------------------
 * A model's value on a day is a weighted average (geometric) of your sale prices,
 * where each sale's weight falls off smoothly with its distance in days
 * (a Gaussian kernel). Sales close to the day dominate; the line glides between
 * them instead of stepping, so it moves day to day like a ticker.
 *
 * The kernel width adapts to how often a model sells: busy references track
 * recent sales tightly, rare ones are smoothed over a longer window.
 *   bandwidth = clamp(average days between sales, MIN_BANDWIDTH, MAX_BANDWIDTH)
 *
 * Retail list prices, where on file, are the reference line and give the premium
 * to retail. A model with no sales is valued at retail; a model with neither is
 * left out. History is restated when a new
 * sale arrives, the same way a price guide refines past estimates.
 */
export const MIN_BANDWIDTH_DAYS = 10;
export const MAX_BANDWIDTH_DAYS = 45;

/** Index levels are rebased to this value on their first day. */
export const INDEX_BASE = 1000;

function retailStepSeries(rows: RetailPrice[], days: Day[]): number[] {
  const sorted = [...rows].sort((a, b) => a.effective.localeCompare(b.effective));
  let j = -1;
  return days.map((d) => {
    while (j + 1 < sorted.length && sorted[j + 1].effective <= d) j++;
    return j >= 0 ? sorted[j].price : sorted[0]?.price ?? 0;
  });
}

export function bandwidthFor(sales: Sale[]): number {
  if (sales.length < 2) return MAX_BANDWIDTH_DAYS;
  const span = daysBetween(sales[0].date, sales[sales.length - 1].date);
  const avgGap = span / (sales.length - 1);
  return Math.min(MAX_BANDWIDTH_DAYS, Math.max(MIN_BANDWIDTH_DAYS, avgGap));
}

export function valueSeries(retailRows: RetailPrice[], sales: Sale[], start: Day, end: Day) {
  const days = dayRange(start, end);
  const retail = retailRows.length ? retailStepSeries(retailRows, days) : null;
  const sorted = [...sales].filter((s) => s.date <= end).sort((a, b) => a.date.localeCompare(b.date));
  const obs = sorted.map((s) => ({ day: daysBetween(start, s.date), logPrice: Math.log(s.price) }));
  const h = bandwidthFor(sorted);

  const values = days.map((_, i) => {
    if (obs.length === 0) return retail?.[i] ?? 0;
    // Subtract the nearest sale's exponent so far-away days don't underflow to 0/0.
    const z = obs.map((o) => ((i - o.day) / h) ** 2 / 2);
    const zMin = Math.min(...z);
    let w = 0;
    let wl = 0;
    obs.forEach((o, k) => {
      const wk = Math.exp(zMin - z[k]);
      w += wk;
      wl += wk * o.logPrice;
    });
    return Math.exp(wl / w);
  });

  return {
    series: days.map((time, i) => ({ time, value: Math.round(values[i]) })),
    retailSeries: retail ? days.map((time, i) => ({ time, value: retail[i] })) : [],
  };
}

function valueOnOrBefore(series: Point[], day: Day): number {
  // Series are daily and contiguous, so index arithmetic is exact.
  if (series.length === 0) return 0;
  const i = Math.min(series.length - 1, daysBetween(series[0].time, day));
  return series[Math.max(0, i)].value;
}

function change(series: Point[], from: Day): Change {
  const last = series[series.length - 1].value;
  const prev = valueOnOrBefore(series, from);
  return { abs: last - prev, pct: prev ? (last / prev - 1) * 100 : 0 };
}

export function quoteFor(series: Point[]): Omit<Quote, "retail" | "premiumPct"> {
  if (series.length === 0) {
    const flat = { abs: 0, pct: 0 };
    return { last: 0, d1: flat, w1: flat, m1: flat, ytd: flat, y1: flat, high52: 0, low52: 0 };
  }
  const lastDay = series[series.length - 1].time;
  const yearAgo = addDays(lastDay, -365);
  const window = series.filter((p) => p.time > yearAgo);
  return {
    last: series[series.length - 1].value,
    d1: change(series, addDays(lastDay, -1)),
    w1: change(series, addDays(lastDay, -7)),
    m1: change(series, addDays(lastDay, -30)),
    ytd: change(series, `${Number(lastDay.slice(0, 4)) - 1}-12-31`),
    y1: change(series, yearAgo),
    high52: Math.max(...window.map((p) => p.value)),
    low52: Math.min(...window.map((p) => p.value)),
  };
}

/**
 * Chain-linked, equal-weighted index: each day's move is the average daily return
 * of the constituents trading on both days, so models join when their first sale
 * arrives without causing a jump.
 */
function chainIndex(members: Point[][]): Point[] {
  if (members.length === 0) return [];
  const start = members.map((s) => s[0].time).sort()[0];
  const end = members.map((s) => s[s.length - 1].time).sort().at(-1)!;
  const lookups = members.map((s) => new Map(s.map((p) => [p.time, p.value])));
  const days = dayRange(start, end);
  let level = INDEX_BASE;
  return days.map((time, i) => {
    if (i > 0) {
      const prev = days[i - 1];
      const returns = lookups
        .filter((m) => m.has(prev) && m.has(time))
        .map((m) => m.get(time)! / m.get(prev)!);
      if (returns.length) level *= returns.reduce((a, b) => a + b, 0) / returns.length;
    }
    return { time, value: Math.round(level * 100) / 100 };
  });
}

function buildIndex(symbol: string, name: string, brand: Brand | null, members: ModelView[]): IndexView {
  const series = chainIndex(members.map((m) => m.series));
  return { symbol, name, brand, series, quote: quoteFor(series), constituents: members.map((m) => m.model.ticker) };
}

/** Turns raw catalog, retail and sales rows into everything the site renders. */
export function computeMarket(input: MarketInput): Market {
  const brandBySlug = new Map(input.brands.map((b) => [b.slug, b]));

  const models: ModelView[] = input.models
    .filter((m) => brandBySlug.has(m.brand))
    .flatMap((model) => {
      const retailRows = input.retail.filter((r) => r.ticker === model.ticker);
      const sales = input.sales
        .filter((s) => s.ticker === model.ticker && s.date <= input.asOf)
        .sort((a, b) => a.date.localeCompare(b.date));
      if (retailRows.length === 0 && sales.length === 0) return [];
      // A model starts trading on its first sale; before that there is no market signal.
      const firstRetail = retailRows.map((r) => r.effective).sort()[0];
      const start = sales.length ? sales[0].date : firstRetail;
      const { series, retailSeries } = valueSeries(retailRows, sales, start, input.asOf);
      const base = quoteFor(series);
      const retail = retailSeries.length ? retailSeries[retailSeries.length - 1].value : null;
      const since90 = addDays(input.asOf, -90);
      return [
        {
          model,
          brand: brandBySlug.get(model.brand)!,
          series,
          retailSeries,
          sales,
          quote: { ...base, retail, premiumPct: retail ? (base.last / retail - 1) * 100 : null },
          sales90d: sales.filter((s) => s.date > since90).length,
        },
      ];
    });

  const indexes = input.brands
    .map((b) => {
      const members = models.filter((m) => m.brand.slug === b.slug);
      return members.length ? buildIndex(b.symbol, `${b.name} Index`, b, members) : null;
    })
    .filter((x): x is IndexView => x !== null);

  // Composite: equal weight per brand index, so one brand with many models can't dominate.
  const compSeries = chainIndex(indexes.map((ix) => ix.series));
  const composite: IndexView = {
    symbol: "PINX",
    name: "Pinstack Composite",
    brand: null,
    series: compSeries,
    quote: quoteFor(compSeries),
    constituents: models.map((m) => m.model.ticker),
  };

  return { asOf: input.asOf, source: input.source, brands: input.brands, models, composite, indexes };
}
