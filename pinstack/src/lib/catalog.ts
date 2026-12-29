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
  { slug: "panerai", name: "Panerai", symbol: "PAM", color: "#7f8f5a" },
  { slug: "tudor", name: "Tudor", symbol: "TDR", color: "#c0453a" },
  { slug: "breitling", name: "Breitling", symbol: "BRT", color: "#e2b34a" },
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
  /** Only models with sample parameters appear in the sample-data prototype. */
  sample?: SampleParams;
}

const m = (
  brand: string,
  reference: string,
  family: string,
  name: string,
  storeHandle: string | null,
  sample: SampleParams | undefined,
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
  // References from your own trading history (real data only; no sample parameters)
  m("audemars-piguet", "26470ST", "Royal Oak Offshore Chronograph", "Offshore Chronograph 42 Steel",
    "audemars-piguet-royal-oak-offshore-chronograph-watch-26470st-oo-a820cr-01", undefined, "AP-26470ST"),
  m("audemars-piguet", "26470OR", "Royal Oak Offshore Chronograph", "Offshore Chronograph 42 Rose Gold",
    "audemars-piguet-royal-oak-offshore-selfwinding-chronograph-watch-26470or-oo-a125cr-01", undefined, "AP-26470OR"),
  m("audemars-piguet", "26401RO", "Royal Oak Offshore Chronograph", "Offshore Chronograph 44 Rose Gold",
    "audemars-piguet-royal-oak-offshore-chronograph-watch-26401ro-oo-a002ca-02", undefined, "AP-26401RO"),
  m("audemars-piguet", "26170ST", "Royal Oak Offshore Chronograph", "Offshore Chronograph 42 \"Panda\"",
    "audemars-piguet-royal-oak-offshore-panda-chronograph-26170st-oo-d101cr-02", undefined, "AP-26170ST"),
  m("audemars-piguet", "26400IO", "Royal Oak Offshore Chronograph", "Offshore Chronograph 44 Titanium Ceramic",
    "audemars-piguet-royal-oak-offshore-selfwinding-chronograph-watch-44mm-titanium-ceramic-case-grey-and-blue-dial-grey-rubber-strap-26400io-oo-a004ca-02", undefined, "AP-26400IO"),
  m("audemars-piguet", "26405CE", "Royal Oak Offshore Chronograph", "Offshore Chronograph 44 Black Ceramic",
    "audemars-piguet-royal-oak-offshore-chronograph-watch-26405ce-oo-a002ca-02", undefined, "AP-26405CE"),
  m("audemars-piguet", "15710ST", "Royal Oak Offshore Diver", "Offshore Diver 42 Steel",
    "audemars-piguet-royal-oak-offshore-diver-watch-15710st-oo-a085ca-01", undefined, "AP-15710ST"),
  m("rolex", "116710BLNR", "GMT-Master II", "GMT-Master II 40 \"Batman\" (116710)",
    "rolex-steel-gmt-master-ii-40-watch-black-and-blue-batman-bezel-black-dial-oyster-bracelet-116710blnr", undefined, "RLX-116710BLNR"),
  m("rolex", "126710BLNR", "GMT-Master II", "GMT-Master II 40 \"Batman\"",
    "rolex-steel-gmt-master-ii-40-watch-black-and-blue-batman-bezel-black-dial-jubilee-bracelet-126710blnr", undefined, "RLX-126710BLNR"),
  m("rolex", "126710GRNR", "GMT-Master II", "GMT-Master II 40 Grey/Black",
    "rolex-gmt-master-ii-40mm-black-dial-cerachrom-bezel-oyster-bracelet-126710grnr-2024-model", undefined, "RLX-126710GRNR"),
  m("rolex", "126713GRNR", "GMT-Master II", "GMT-Master II 40 Two-Tone Grey/Black",
    "rolex-gmt-master-ii-black-dial-steel-18kt-yellow-gold-mens-watch-126713grnr", undefined, "RLX-126713GRNR"),
  m("rolex", "126718GRNR", "GMT-Master II", "GMT-Master II 40 Yellow Gold Grey/Black",
    "rolex-gmt-master-ii-40mm-yellow-gold-tiger-iron-dial-cerachrom-bezel-oyster-bracelet-126718grnr-2025", undefined, "RLX-126718GRNR"),
  m("rolex", "116713LN", "GMT-Master II", "GMT-Master II 40 Two-Tone Black",
    "rolex-steel-date-gmt-master-ii-40-watch-black-bezel-black-dial-oyster-bracelet-116713ln", undefined, "RLX-116713LN"),
  m("rolex", "116500LN", "Cosmograph Daytona", "Daytona 40 Steel White Dial \"Panda\"",
    "rolex-steel-cosmograph-daytona-40-watch-white-panda-index-dial-116500ln-w", undefined, "RLX-116500LN"),
  m("rolex", "116500LN", "Cosmograph Daytona", "Daytona 40 Steel Black Dial", null, undefined, "RLX-116500LN-BK"),
  m("rolex", "116508", "Cosmograph Daytona", "Daytona 40 Yellow Gold",
    "rolex-yellow-gold-cosmograph-daytona-40-watch-white-index-dial-116508-wi", undefined, "RLX-116508"),
  m("rolex", "116509", "Cosmograph Daytona", "Daytona 40 White Gold",
    "rolex-white-gold-cosmograph-daytona-40-watch-steel-and-black-index-dial-116509-stbk", undefined, "RLX-116509"),
  m("rolex", "126519LN", "Cosmograph Daytona", "Daytona 40 White Gold Oysterflex",
    "rolex-white-gold-cosmograph-daytona-watch-black-cerachrom-bezel-steel-and-black-index-dial-oysterflex-strap-126519ln-stbkiof", undefined, "RLX-126519LN"),
  m("rolex", "116610LV", "Submariner Date", "Submariner Date 40 \"Hulk\"",
    "rolex-steel-submariner-date-watch-the-hulk-green-dial-116610lv", undefined, "RLX-116610LV"),
  m("rolex", "126610LV", "Submariner Date", "Submariner Date 41 Green Bezel",
    "rolex-steel-submariner-date-watch-the-starbucks-green-bezel-black-dial-2020-release-126610lv", undefined, "RLX-126610LV"),
  m("rolex", "116613LB", "Submariner Date", "Submariner Date 40 Two-Tone Blue",
    "rolex-submariner-bluesy-18kt-gold-ss-blue-sunburst-dial-116613lb", undefined, "RLX-116613LB"),
  m("rolex", "124300", "Oyster Perpetual", "Oyster Perpetual 41",
    "rolex-oyster-perpetual-41-watch-domed-bezel-yellow-index-dial-oyster-bracelet-2020-release-124300-yio", undefined, "RLX-124300"),
  m("rolex", "228238", "Day-Date 40", "Day-Date 40 Yellow Gold",
    "rolex-yellow-gold-day-date-40-watch-fluted-bezel-white-bevelled-roman-dial-president-bracelet-228238-wrp", undefined, "RLX-228238"),
  m("rolex", "226570", "Explorer II", "Explorer II 42",
    "rolex-oyster-perpetual-explorer-ii-watch-oystersteel-white-dial-oyster-bracelet-2021-release-226570-w", undefined, "RLX-226570"),
  m("patek-philippe", "5980/1R", "Nautilus Chronograph", "Nautilus Chronograph 5980/1R Rose Gold",
    "patek-philippe-nautilus-chronograph-date-rose-gold-black-dial-5980-1r-001", undefined, "PP-5980R"),
  m("patek-philippe", "5712/1A", "Nautilus", "Nautilus 5712/1A Steel",
    "patek-philippe-nautilus-moon-phases-stainless-steel-black-blue-dial-5712-1a-001", undefined, "PP-5712A"),
  m("patek-philippe", "5712G", "Nautilus", "Nautilus 5712G White Gold",
    "patek-philippe-nautilus-moon-phases-white-gold-slate-gray-dial-5712g-001", undefined, "PP-5712G"),
  m("patek-philippe", "5168G", "Aquanaut", "Aquanaut 42.2 White Gold",
    "patek-philippe-aquanaut-jumbo-white-gold-blue-dial-42-2-mm-5168g-001", undefined, "PP-5168G"),
  m("patek-philippe", "5164A", "Aquanaut Travel Time", "Aquanaut Travel Time Steel",
    "patek-philippe-aquanaut-travel-time-stainless-steel-black-dial-5164a-1", undefined, "PP-5164A"),
  m("omega", "310.30.42.50.01", "Speedmaster Moonwatch", "Speedmaster Moonwatch Black",
    "omega-speedmaster-moonwatch-professional-42mm-steel-black-dial-ref-310-30-42-50-01-004", undefined, "OMG-MOONWATCH"),
  m("omega", "311.92.44.30.01.001", "Speedmaster Dark Side of the Moon", "Speedmaster Dark Side of the Moon",
    "omega-speedmaster-moonwatch-chronograph-dark-side-of-the-moon-apollo-8-44-25-mm-black-ceramic-case-black-dial-perforated-black-leather-strap-311-92-44-30-01-001", undefined, "OMG-DSOTM"),
  m("omega", "310.30.40.50.06.001", "Speedmaster", "Speedmaster \"First Omega in Space\"",
    "2024-omega-speedmaster-first-in-space-anniversary-b-p-310-30-40-50-06-001", undefined, "OMG-FOIS"),
  m("omega", "311.30.40.30.01.001", "Speedmaster", "Speedmaster \"Ed White\" Calibre 321",
    null, undefined, "OMG-EDWHITE"),
  m("omega", "210.90.42.20.01.001", "Seamaster Diver 300M", "Seamaster 300M \"No Time To Die\" Titanium",
    "omega-seamaster-diver-300m-james-bond-007-edition-42mm-titanium-black-dial-ref-210-90-42-20-01-001", undefined, "OMG-NTTD"),
  m("omega", "210.32.42.20.06.001", "Seamaster Diver 300M", "Seamaster Diver 300M 42 Blue",
    "omega-seamaster-diver-300m-co-axial-master-chronometer-watch-42-mm-steel-case-unidirectional-bezel-pvd-chrome-colour-ceramic-dial-blue-rubber-strap-210-32-42-20-06-001", undefined, "OMG-SMP300"),
  m("omega", "212.32.41.20.04.001", "Seamaster Diver 300M", "Seamaster 300M \"Commander's Watch\"",
    null, undefined, "OMG-COMMANDER"),
  m("omega", "220.12.41.21.03.005", "Seamaster Aqua Terra", "Aqua Terra 41 Small Seconds",
    "omega-seamaster-aqua-terra-150m-41mm-steel-texture-blue-dial-ref-220-12-41-21-03-005", undefined, "OMG-AQUATERRA"),
  m("panerai", "PAM01616", "Submersible", "Submersible Carbotech 47 PAM01616",
    "panerai-submersible-carbotech-47mm-carbotech-pam01616", undefined, "PAM-01616"),
  m("tudor", "M79360N", "Black Bay Chrono", "Black Bay Chrono Steel",
    "2025-tudor-black-bay-chronograph-79360n-flamingo-blue-turquoise-m79360n", undefined, "TDR-M79360N"),
  m("breitling", "A17320", "Superocean", "Superocean 42 (A17320)",
    null, undefined, "BRT-A17320"),
  m("breitling", "A23311121C1X1", "Top Time", "Top Time Chronograph",
    "breitling-top-time-triumph-stainless-steel-a23311121c1x1", undefined, "BRT-A23311"),
];

export const STORE_ORIGIN = (process.env.NEXT_PUBLIC_STORE_URL ?? "https://chronocandy.com").replace(/\/$/, "");

/** Link to the matching Chrono Candy listing, or a store search when there is none. */
export function storeUrl(model: WatchModel): string {
  if (model.storeHandle) return `${STORE_ORIGIN}/products/${model.storeHandle}`;
  return `${STORE_ORIGIN}/search?q=${encodeURIComponent(`${model.reference}`)}`;
}

/**
 * Listings that are one dial of a reference. Dealer prices for these match on the dial too,
 * and their photos never come from a reference search (which can't tell dials apart).
 */
export const DIAL: Record<string, string> = {
  "RLX-116500LN": "white",
  "RLX-116500LN-BK": "black",
};
