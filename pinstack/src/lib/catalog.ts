import type { Brand, WatchModel } from "./types";

/**
 * Brands and models tracked by Pinstack. In production these rows live in
 * Supabase (`brands`, `models`); this file seeds them and backs the sample data.
 */
export const BRANDS: Brand[] = [
  { slug: "rolex", name: "Rolex", symbol: "RLX", color: "#3fa36b" },
  { slug: "patek-philippe", name: "Patek Philippe", symbol: "PP", color: "#5b8def" },
  { slug: "audemars-piguet", name: "Audemars Piguet", symbol: "AP", color: "#c9a227" },
  { slug: "hublot", name: "Hublot", symbol: "HUB", color: "#e0644f" },
  { slug: "richard-mille", name: "Richard Mille", symbol: "RM", color: "#b06ad9" },
  { slug: "vacheron-constantin", name: "Vacheron Constantin", symbol: "VC", color: "#4fb8c9" },
  { slug: "omega", name: "Omega", symbol: "OMG", color: "#9aa4b2" },
  { slug: "cartier", name: "Cartier", symbol: "CAR", color: "#d1477a" },
];

/**
 * Parameters for generating sample data only. Real deployments ignore these and
 * read retail prices and sales from Supabase.
 */
export interface SampleParams {
  msrp: number; // list price at the start of the sample window
  msrpStepPct: number; // list price increase each January 1
  premiumStart: number; // market / retail at the start
  premiumEnd: number; // market / retail at the end
  vol: number; // daily volatility of the premium (log)
  saleEveryDays: number; // average gap between your sales
}

export interface CatalogEntry extends WatchModel {
  sample: SampleParams;
}

const m = (
  brand: string,
  reference: string,
  family: string,
  name: string,
  storeHandle: string | null,
  sample: SampleParams,
  ticker?: string,
): CatalogEntry => {
  const sym = BRANDS.find((b) => b.slug === brand)!.symbol;
  return {
    ticker: ticker ?? `${sym}-${reference.replace(/[^A-Za-z0-9]/g, "").toUpperCase()}`,
    brand,
    reference,
    family,
    name,
    storeHandle,
    sample,
  };
};

export const CATALOG: CatalogEntry[] = [
  // Rolex
  m("rolex", "126610LN", "Submariner Date", "Submariner Date 41 Black",
    "rolex-steel-submariner-date-watch-black-bezel-black-dial-2020-release-126610ln",
    { msrp: 10250, msrpStepPct: 4, premiumStart: 1.38, premiumEnd: 1.42, vol: 0.006, saleEveryDays: 9 }),
  m("rolex", "126710BLRO", "GMT-Master II", "GMT-Master II 40 \"Pepsi\" Jubilee",
    "rolex-steel-gmt-master-ii-40-watch-blue-and-red-pepsi-bezel-black-dial-jubilee-bracelet-126710blro-j",
    { msrp: 10900, msrpStepPct: 4, premiumStart: 2.0, premiumEnd: 1.92, vol: 0.007, saleEveryDays: 12 }),
  m("rolex", "126500LN", "Cosmograph Daytona", "Daytona 40 White Dial",
    "rolex-oystersteel-cosmograph-daytona-watch-black-cerachrom-bezel-white-index-dial-oyster-bracelet-126500ln-wio",
    { msrp: 15100, msrpStepPct: 4, premiumStart: 1.95, premiumEnd: 2.05, vol: 0.007, saleEveryDays: 11 }),
  m("rolex", "126334", "Datejust 41", "Datejust 41 Fluted White Roman",
    "rolex-steel-and-white-gold-rolesor-datejust-41-watch-fluted-bezel-white-roman-dial-oyster-bracelet-126334-wro",
    { msrp: 11200, msrpStepPct: 4, premiumStart: 1.18, premiumEnd: 1.22, vol: 0.005, saleEveryDays: 8 }),
  m("rolex", "224270", "Explorer", "Explorer 40",
    "rolex-explorer-40-black-dial-mens-watch-224270",
    { msrp: 7900, msrpStepPct: 4, premiumStart: 1.35, premiumEnd: 1.3, vol: 0.006, saleEveryDays: 16 }),

  // Patek Philippe
  m("patek-philippe", "5167A-001", "Aquanaut", "Aquanaut 40 Steel Black",
    "patek-philippe-aquanaut-date-sweep-seconds-stainless-steel-black-dial-5167a-001",
    { msrp: 24500, msrpStepPct: 5, premiumStart: 3.3, premiumEnd: 3.4, vol: 0.008, saleEveryDays: 21 }, "PP-5167A"),
  m("patek-philippe", "5968A-001", "Aquanaut Chronograph", "Aquanaut Chronograph 42.2 Black",
    "patek-philippe-aquanaut-42-2-mm-chronograph-stainless-steel-black-dial-5968a-001",
    { msrp: 51000, msrpStepPct: 5, premiumStart: 3.2, premiumEnd: 3.05, vol: 0.008, saleEveryDays: 35 }, "PP-5968A"),
  m("patek-philippe", "5711/1R-001", "Nautilus", "Nautilus 5711 Rose Gold Brown",
    "patek-philippe-nautilus-date-sweep-seconds-rose-gold-brown-dial-5711-1r-001",
    { msrp: 66000, msrpStepPct: 0, premiumStart: 3.1, premiumEnd: 3.3, vol: 0.009, saleEveryDays: 45 }, "PP-5711R"),
  m("patek-philippe", "5227G-001", "Calatrava", "Calatrava White Gold Ivory",
    "patek-philippe-calatrava-white-gold-ivory-dial-5227g-001",
    { msrp: 39000, msrpStepPct: 5, premiumStart: 0.84, premiumEnd: 0.82, vol: 0.005, saleEveryDays: 30 }, "PP-5227G"),

  // Audemars Piguet
  m("audemars-piguet", "15510ST.OO.1320ST.01", "Royal Oak", "Royal Oak 41 Selfwinding Blue",
    "audemars-piguet-royal-oak-41mm-selfwinding-50th-anniversary-stainless-steel-blue-dial-15510st-oo-1320st-01",
    { msrp: 29900, msrpStepPct: 5, premiumStart: 2.0, premiumEnd: 2.2, vol: 0.008, saleEveryDays: 14 }, "AP-15510ST"),
  m("audemars-piguet", "26240ST.OO.1320ST.01", "Royal Oak Chronograph", "Royal Oak Chronograph 41 Blue",
    "audemars-piguet-royal-oak-chronograph-41mm-50th-anniversary-stainless-steel-blue-dial-26240st-oo-1320st-01",
    { msrp: 39900, msrpStepPct: 5, premiumStart: 1.85, premiumEnd: 1.95, vol: 0.008, saleEveryDays: 18 }, "AP-26240ST"),
  m("audemars-piguet", "15202ST.OO.1240ST.01", "Royal Oak Jumbo", "Royal Oak Jumbo Extra-Thin 15202",
    "audemars-piguet-prestige-sports-collection-royal-oak-watch-15202st-oo-1240st-01",
    { msrp: 34000, msrpStepPct: 0, premiumStart: 2.45, premiumEnd: 2.4, vol: 0.009, saleEveryDays: 40 }, "AP-15202ST"),
  m("audemars-piguet", "26420SO.OO.A600CA.01", "Royal Oak Offshore", "Offshore Chronograph 43 Taupe",
    "audemars-piguet-royal-oak-offshore-43mm-chronograph-stainless-steel-ceramic-taupe-brown-dial-26420so-oo-a600ca-01",
    { msrp: 37400, msrpStepPct: 5, premiumStart: 1.12, premiumEnd: 1.06, vol: 0.007, saleEveryDays: 25 }, "AP-26420SO"),

  // Hublot (not stocked on Chrono Candy yet; links fall back to store search)
  m("hublot", "441.NX.1171.RX", "Big Bang Unico", "Big Bang Unico 42 Titanium", null,
    { msrp: 21500, msrpStepPct: 3, premiumStart: 0.7, premiumEnd: 0.66, vol: 0.007, saleEveryDays: 28 }, "HUB-441NX"),
  m("hublot", "511.NX.1171.RX", "Classic Fusion", "Classic Fusion 45 Titanium", null,
    { msrp: 9200, msrpStepPct: 3, premiumStart: 0.62, premiumEnd: 0.6, vol: 0.006, saleEveryDays: 30 }, "HUB-511NX"),
  m("hublot", "642.NX.0170.RX", "Spirit of Big Bang", "Spirit of Big Bang 42 Titanium", null,
    { msrp: 24800, msrpStepPct: 3, premiumStart: 0.72, premiumEnd: 0.7, vol: 0.007, saleEveryDays: 40 }, "HUB-642NX"),

  // Richard Mille
  m("richard-mille", "RM 011", "RM 011", "RM 011 Felipe Massa Titanium",
    "richard-mille-felipe-massa-titanium-rm-011",
    { msrp: 150000, msrpStepPct: 0, premiumStart: 1.25, premiumEnd: 1.2, vol: 0.009, saleEveryDays: 60 }, "RM-011"),
  m("richard-mille", "RM 035", "RM 035", "RM 035 Rafael Nadal \"Black Toro\"",
    "richard-mille-americas-rafael-nadal-black-toro-ceramic-rm-035",
    { msrp: 165000, msrpStepPct: 0, premiumStart: 1.3, premiumEnd: 1.33, vol: 0.009, saleEveryDays: 75 }, "RM-035"),

  // Vacheron Constantin
  m("vacheron-constantin", "5500V/110A-B075", "Overseas Chronograph", "Overseas Chronograph Blue",
    "vacheron-constantin-overseas-5500v-110a-b075",
    { msrp: 35500, msrpStepPct: 4, premiumStart: 1.45, premiumEnd: 1.5, vol: 0.007, saleEveryDays: 40 }, "VC-5500V"),
  m("vacheron-constantin", "4100U/110R-B180", "Patrimony", "Patrimony Self-Winding Rose Gold",
    "vacheron-constantin-patrimony-4100u-110r-b180",
    { msrp: 31000, msrpStepPct: 4, premiumStart: 1.08, premiumEnd: 1.1, vol: 0.006, saleEveryDays: 50 }, "VC-4100U"),

  // Omega
  m("omega", "310.30.42.50.04.001", "Speedmaster Moonwatch", "Speedmaster Moonwatch White Dial",
    "2024-omega-speedmaster-moonwatch-new-white-dial-42mm-watch-310-30-42-50-04-001",
    { msrp: 7900, msrpStepPct: 3, premiumStart: 1.05, premiumEnd: 0.98, vol: 0.006, saleEveryDays: 14 }, "OMG-310WHT"),
  m("omega", "310.32.42.50.02.001", "Speedmaster Snoopy", "Speedmaster Silver Snoopy 50th",
    "2025-new-omega-speedmaster-50th-anniversary-310-32-42-50-02-001-silver-snoopy",
    { msrp: 10000, msrpStepPct: 3, premiumStart: 1.75, premiumEnd: 1.6, vol: 0.008, saleEveryDays: 20 }, "OMG-SNOOPY"),

  // Cartier
  m("cartier", "W2SA0012", "Santos-Dumont", "Santos-Dumont 38 Two-Tone",
    "cartier-santos-dumont-watch-38-mm-pink-gold-and-steel-case-silver-dial-black-strap-w2sa0012",
    { msrp: 6900, msrpStepPct: 4, premiumStart: 0.86, premiumEnd: 0.84, vol: 0.005, saleEveryDays: 22 }),
  m("cartier", "WGTA0342", "Tank Louis Cartier", "Tank Louis 22 Yellow Gold",
    "cartier-tank-louis-cartier-22mm-yellow-gold-white-dial-ref-wgta0342",
    { msrp: 12600, msrpStepPct: 4, premiumStart: 0.95, premiumEnd: 1.0, vol: 0.005, saleEveryDays: 30 }),
];

export const STORE_ORIGIN = (process.env.NEXT_PUBLIC_STORE_URL ?? "https://chronocandy.com").replace(/\/$/, "");

/** Link to the matching Chrono Candy listing, or a store search when there is none. */
export function storeUrl(model: WatchModel): string {
  if (model.storeHandle) return `${STORE_ORIGIN}/products/${model.storeHandle}`;
  return `${STORE_ORIGIN}/search?q=${encodeURIComponent(`${model.reference}`)}`;
}
