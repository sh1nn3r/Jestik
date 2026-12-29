/** Public-site settings. Brand name and pricing rules live here so they change in one place. */
export const SITE = {
  name: "Pinstack",
  tagline: "Watch prices, valuations and market updates",
};

const pctEnv = (name: string, fallback: number) => {
  const v = Number(process.env[name]);
  return Number.isFinite(v) && process.env[name] !== undefined && process.env[name] !== "" ? v : fallback;
};

/**
 * Markup applied to every source price before it is shown publicly, in percent.
 * Set PRICE_MARKUP_PCT (e.g. 12) once wholesale comps are loaded; 0 shows prices as recorded.
 */
export const PRICE_MARKUP_PCT = pctEnv("PRICE_MARKUP_PCT", 0);

/** Valuation adjustments relative to an excellent, full-set example. */
export const CONDITIONS = [
  { id: "unworn", label: "Unworn / stickers on", factor: 1.04 },
  { id: "excellent", label: "Excellent, light wear", factor: 1.0 },
  { id: "very-good", label: "Very good, visible wear", factor: 0.96 },
  { id: "good", label: "Good, scratches or dings", factor: 0.91 },
  { id: "fair", label: "Fair, needs service or polish", factor: 0.82 },
] as const;

export const SETS = [
  { id: "full", label: "Box and papers", factor: 1.0 },
  { id: "papers", label: "Papers only", factor: 0.95 },
  { id: "box", label: "Box only", factor: 0.92 },
  { id: "none", label: "Watch only", factor: 0.88 },
] as const;

export type ConditionId = (typeof CONDITIONS)[number]["id"];
export type SetId = (typeof SETS)[number]["id"];
