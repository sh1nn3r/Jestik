/** Editorial content for the public site: head-to-head pairings and buyer's guides. */

export const PAIRS = [
  { a: "RLX-116500LN", b: "RLX-126500LN", title: "Daytona: 116500LN vs 126500LN", image: "vs-daytona-116500ln-126500ln.jpg" },
  { a: "RLX-126710BLNR", b: "RLX-126710GRNR", title: "GMT-Master II: Batman vs Bruce Wayne", image: "vs-gmt.jpg" },
  { a: "RLX-116610LV", b: "RLX-126610LV", title: "Submariner: the 40mm vs 41mm Kermit", image: "vs-submariner-124060-126610ln.jpg" },
  { a: "PP-5168G", b: "PP-5164A", title: "Aquanaut: 5168G vs Travel Time 5164A", image: "vs-aqua.jpg" },
  { a: "OMG-MOONWATCH", b: "OMG-SNOOPY", title: "Speedmaster: Moonwatch vs Silver Snoopy", image: "vs-speedy.jpg" },
  { a: "PP-5712A", b: "PP-5980R", title: "Nautilus: 5712/1A vs 5980/1R", image: "vs-nautilus-5711-5811.jpg" },
];

export interface Guide {
  slug: string;
  title: string;
  dek: string;
  image: string;
  minutes: number;
  body: { h?: string; p?: string; list?: string[] }[];
}

export const GUIDES: Guide[] = [
  {
    slug: "what-full-set-means",
    title: "What “full set” really means",
    dek: "Box, papers, tags and extras: what each piece adds to a watch’s value, and what to check before you pay for it.",
    image: "guide-full-set.jpg",
    minutes: 5,
    body: [
      { p: "“Full set” is the most used phrase in the pre-owned market and one of the least consistent. Two listings can both say it and mean very different things. Here is what a complete set is, and why each part matters to the price." },
      { h: "The core: warranty card and box" },
      { p: "The warranty card (or certificate on older pieces) is the single most important accessory. It ties the serial number to an authorised dealer and a date of sale, which supports authenticity and establishes the watch’s age. The inner and outer box matter less, but buyers notice when they are missing." },
      { h: "What else belongs in the set" },
      { list: ["Hang tags and the green seal tag (Rolex) or certificate of origin (Patek Philippe, AP)", "Instruction booklet and chronometer or calendar booklet", "Spare links, which can be costly and slow to replace", "Original purchase receipt, ideally with personal details redacted", "Service papers if the watch has been to the brand"] },
      { h: "How much it adds" },
      { p: "On modern sports models the gap between watch-only and box and papers is commonly 8–15%. On vintage pieces original papers can add far more, because they are scarce and hard to fake convincingly. Our valuation tool applies a typical adjustment; a firm offer depends on what is actually present." },
      { h: "Before you pay for a full set" },
      { list: ["Match the serial number on the card to the case", "Check the card’s dealer stamp and date are plausible for the model year", "Ask whether links are original to the bracelet", "Be wary of a pristine box with a heavily worn watch: sets get married together"] },
    ],
  },
  {
    slug: "servicing-and-value",
    title: "Servicing and resale value",
    dek: "When a service helps a sale, when polishing hurts it, and what to keep from the brand’s paperwork.",
    image: "guide-service.jpg",
    minutes: 4,
    body: [
      { p: "A mechanical watch needs a service every five to ten years. For resale, the question is less whether it has been serviced and more how." },
      { h: "Brand service versus independent" },
      { p: "A recent service by the manufacturer, with paperwork, reassures buyers and supports a higher price, especially on complicated watches. A good independent service is fine for wear, but buyers will usually pay a little less without the brand’s records." },
      { h: "Polishing is the big one" },
      { p: "Brands often polish the case during a service unless you ask them not to. Sharp, unpolished case lines are worth real money on sports models like the Royal Oak and Nautilus, where a heavy polish can soften the bevels. When you send a watch in, request “no polish” unless you want it." },
      { h: "Keep these" },
      { list: ["The service invoice and warranty card", "Any replaced original parts the service centre returns (old hands, dials or bezels can matter on vintage)", "Photos of the watch before it went in"] },
      { h: "Should you service before selling?" },
      { p: "Usually not, unless the watch is not running properly. A buyer will often prefer to choose the service themselves, and the cost of a full service is rarely recovered in a higher price. Tell us the service history when you ask for a valuation." },
    ],
  },
  {
    slug: "spotting-a-fake-rolex",
    title: "Spotting a fake Rolex",
    dek: "The checks that catch most counterfeits, and why the best fakes now need a professional eye.",
    image: "guide-fake-rolex.jpg",
    minutes: 6,
    body: [
      { p: "Counterfeits have improved dramatically. Many of the old tells no longer work, and some “super clones” use convincing movements. These checks still catch a lot, but treat them as a first filter, not a guarantee." },
      { h: "Quick checks" },
      { list: ["The cyclops lens should magnify the date about 2.5×, so the date fills it", "The rehaut (inner bezel ring) engraving should line up exactly with the minute markers", "Crown and coronet at six o’clock on the crystal: a tiny etched logo, very hard to see", "Weight: steel Rolex watches feel dense; a light watch is a warning", "Seconds hand sweep should be smooth, not ticking once per second"] },
      { h: "Where good fakes slip" },
      { list: ["Dial printing under a loupe: edges should be crisp with no bleed", "Lume colour and evenness across markers and hands", "Bracelet end links, clasp engraving and the feel of the clasp action", "Serial and model numbers between the lugs: crisp, deep and consistent"] },
      { h: "The only real answer" },
      { p: "Opening the case and examining the movement is what settles it. Every watch we buy, consign or sell is checked this way, and we tell you exactly what we found. If you are buying privately, pay for an inspection before money changes hands." },
    ],
  },
];

export const FAQ = [
  ["How do you calculate a watch’s price?", "Every price comes from completed sales of that exact reference, weighted so recent sales count most. Where a reference trades rarely, we blend in dealer market data and widen the range we show. Prices are estimates of what the watch sells for today, not list prices."],
  ["Is the valuation free?", "Yes. The instant estimate is free and needs no sign-up. If you want a firm offer, send your details and photos and we come back to you, with no obligation."],
  ["How accurate is the instant estimate?", "It is a good guide for watches in typical condition. The final number depends on condition, polishing, completeness, service history and the exact configuration, which is why a firm offer needs photos and, for a purchase, an inspection."],
  ["Can I sell my watch to you?", "Yes. You can sell outright for the fastest payment, consign it so we sell on your behalf, or trade toward another watch. Start from the sell page or request a firm offer after a valuation."],
  ["How do price alerts work?", "Set a target on any watch and we email you when its price crosses it. Your saved watches are kept in your browser on the watchlist page."],
  ["What do the indexes mean?", "Each brand index tracks the average daily move of the references we follow for that brand, starting from 1000. The composite combines every reference. They show direction and momentum, not the price of any single watch."],
  ["Why does a price sometimes not move?", "Prices update when new sales land. A reference that has not traded recently holds its last value until fresh data arrives, so a 0.0% change means no new evidence, not a guarantee of stability."],
];
