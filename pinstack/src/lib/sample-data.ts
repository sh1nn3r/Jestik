import { BRANDS, CATALOG } from "./catalog";
import { dayRange } from "./dates";
import type { Day, MarketInput, RetailPrice, Sale } from "./types";

/** Sample window. Fixed so every build produces the same charts. */
export const SAMPLE_START: Day = "2024-12-01";
export const SAMPLE_AS_OF: Day = "2026-12-11";

/** Small deterministic PRNG (mulberry32) seeded per model. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function gaussian(rand: () => number): number {
  const u = Math.max(rand(), 1e-12);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

const roundTo = (n: number, step: number) => Math.round(n / step) * step;

/**
 * Builds a sample market: retail list prices that rise each January, and a set of
 * your own sales scattered around a hidden "true" market price that drifts and
 * wobbles over time. The pricing engine then rebuilds a value series from only
 * the retail prices and sales, exactly as it does with real data.
 */
export function buildSampleMarket(): MarketInput {
  const retail: RetailPrice[] = [];
  const sales: Sale[] = [];
  const days = dayRange(SAMPLE_START, SAMPLE_AS_OF);
  const n = days.length;

  const entries = CATALOG.filter((c) => c.sample);
  for (const entry of entries) {
    const p = entry.sample!;
    const rand = rng(hash(entry.ticker));

    // Retail: starting list price, then a step every January 1.
    let msrp = p.msrp;
    retail.push({ ticker: entry.ticker, effective: SAMPLE_START, price: msrp });
    for (const year of [2025, 2026]) {
      if (p.msrpStepPct === 0) continue;
      msrp = roundTo(msrp * (1 + p.msrpStepPct / 100), 50);
      retail.push({ ticker: entry.ticker, effective: `${year}-01-01`, price: msrp });
    }
    // Hidden premium path: linear drift in log space + mean-reverting noise + a
    // couple of regime bumps so charts have real swings.
    const logStart = Math.log(p.premiumStart);
    const logEnd = Math.log(p.premiumEnd);
    const bumpAt = Math.floor(n * (0.25 + rand() * 0.5));
    const bumpSize = (rand() - 0.5) * 0.18;
    let noise = 0;
    let nextSale = Math.floor(rand() * p.saleEveryDays);

    days.forEach((day, i) => {
      noise = noise * 0.985 + gaussian(rand) * p.vol;
      const bump = bumpSize * Math.exp(-(((i - bumpAt) / 45) ** 2));
      const logPremium = logStart + (logEnd - logStart) * (i / (n - 1)) + noise + bump;

      if (i === nextSale) {
        // Each sale lands within a few percent of the true market price.
        // Market prices drift up smoothly with list prices rather than jumping on Jan 1.
        const smoothRetail = p.msrp * (1 + p.msrpStepPct / 100) ** (i / 365);
        const price = smoothRetail * Math.exp(logPremium + gaussian(rand) * 0.025);
        sales.push({ ticker: entry.ticker, date: day, price: roundTo(price, price > 50000 ? 500 : 50) });
        const gap = Math.max(2, Math.round(-Math.log(Math.max(rand(), 1e-6)) * p.saleEveryDays));
        nextSale = i + gap;
      }
    });
  }

  return {
    brands: BRANDS,
    models: entries.map((c) => ({
      ticker: c.ticker,
      brand: c.brand,
      reference: c.reference,
      family: c.family,
      name: c.name,
      storeHandle: c.storeHandle,
    })),
    retail,
    sales,
    asOf: SAMPLE_AS_OF,
    source: "sample",
  };
}

