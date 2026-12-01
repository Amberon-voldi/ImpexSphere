export const site = {
  name: "ImpexSphere",
  tagline: "India's spice and commodity trade, verified end to end.",
  description:
    "ImpexSphere is the B2B import–export marketplace of SP International Private Limited: order-backed export of Indian spices, dry fruits and agricultural commodities, export enablement for Indian suppliers, and a verified commodity marketplace.",
  company: "SP International Private Limited",
  companyUrl: "https://spinternationalpvtltd.com",
};

export const nav = [
  { href: "/marketplace", label: "Marketplace" },
  { href: "/prices", label: "Prices" },
  { href: "/suppliers", label: "Suppliers" },
  { href: "/rfq", label: "Buying requests" },
  { href: "/sell", label: "Sell" },
  { href: "/about", label: "About" },
];

export const destinations = [
  "UAE", "Netherlands", "Germany", "USA", "UK", "Saudi Arabia", "Malaysia", "Sri Lanka",
  "Bangladesh", "Vietnam", "Morocco", "Japan", "Singapore", "Spain",
];

export const incoterms = ["EXW", "FOB", "CFR", "CIF", "DAP"];

export const verticals = [
  {
    key: "A",
    title: "Import–export trading",
    body: "We source and export under our own name, and buy only after an overseas buyer has ordered and paid an advance.",
  },
  {
    key: "B",
    title: "B2B commodity marketplace",
    body: "Verified suppliers list prices, stock, MOQs and lab reports. Buyers discover, compare and request quotes.",
  },
  {
    key: "C",
    title: "Export enablement",
    body: "No export licence? We buy from you in a genuine domestic sale and export as seller of record.",
  },
  {
    key: "D",
    title: "Logistics & trade support",
    body: "Already exporting? We coordinate packaging, freight, documentation, customs brokers and forwarders for a fee.",
  },
];

export const tradeSteps = [
  { title: "Buyer order", body: "Specs, quantity, price and delivery agreed." },
  { title: "Payment terms", body: "100% advance by default; 40–50% when negotiated." },
  { title: "Advance received", body: "Procurement starts only after funds arrive." },
  { title: "Procure goods", body: "Bought from verified Indian suppliers." },
  { title: "Quality check", body: "Inspected against the agreed specification." },
  { title: "Pack & document", body: "Export packaging, documents and banking." },
  { title: "Ship", body: "Freight and customs through trusted forwarders." },
  { title: "Settle", body: "Balance collected where an advance was partial." },
];

export const trustPillars = [
  {
    title: "Verified suppliers",
    body: "Suppliers are checked before and while they list, starting with those we've already traded with.",
  },
  {
    title: "Fresh data",
    body: "Suppliers update price, stock and specifications whenever anything material changes.",
  },
  {
    title: "Traceable quality",
    body: "Lab reports and specifications travel with each lot, so buyers can judge quality before enquiring.",
  },
];

export const phases = [
  { title: "Establish trading", body: "Selected spices, reliable buyers, repeatable QC and export." },
  { title: "Structured supplier network", body: "Locations, prices, quantities, MOQs and quality documents on record." },
  { title: "Marketplace launch", body: "Supplier profiles, listings, enquiries and quote requests." },
  { title: "Subscriptions & services", body: "Supplier and buyer tiers, stronger verification tools." },
  { title: "New categories & markets", body: "More commodity sectors and destination countries." },
];

/** Sections the categories are grouped into (categories.category_group). */
export const categoryGroups = [
  { key: "spices", label: "Spices & seeds" },
  { key: "dry_fruits", label: "Dry fruits & nuts" },
] as const;

/** Suggested specification rows for a new listing, by category: [label, example value]. */
export const specTemplates: Record<string, [string, string][]> = {
  turmeric: [["Curcumin", "e.g. 3.5%"], ["Moisture", "e.g. ≤ 10%"], ["Lead (Pb)", "e.g. < 2.5 ppm"]],
  chillies: [["ASTA colour", "e.g. 60–80"], ["Pungency (SHU)", "e.g. 25k–35k"], ["Moisture", "e.g. ≤ 11%"], ["Aflatoxin", "e.g. < 10 ppb"]],
  cumin: [["Purity", "e.g. 99%"], ["Moisture", "e.g. ≤ 9%"], ["Admixture", "e.g. < 1%"]],
  coriander: [["Purity", "e.g. 99%"], ["Split", "e.g. < 5%"], ["Moisture", "e.g. ≤ 10%"]],
  "black-pepper": [["Bulk density", "e.g. 550 g/L"], ["Moisture", "e.g. ≤ 12%"], ["Light berries", "e.g. < 5%"]],
  cardamom: [["Size", "e.g. 7–8 mm"], ["Colour", "e.g. bold green"], ["Litre weight", "e.g. ≥ 435 g"]],
  fennel: [["Purity", "e.g. 99%"], ["Colour", "e.g. bright green"], ["Moisture", "e.g. ≤ 10%"]],
  fenugreek: [["Purity", "e.g. 99%"], ["Moisture", "e.g. ≤ 9%"]],
  "dry-ginger": [["Moisture", "e.g. ≤ 12%"], ["Oleoresin", "e.g. ≥ 4%"], ["Extraneous matter", "e.g. < 1%"]],
  cashew: [["Grade", "e.g. W240, W320, SW, splits"], ["Count per lb", "e.g. 220–240"], ["Moisture", "e.g. ≤ 5%"], ["Broken", "e.g. < 5%"]],
  raisins: [["Type", "e.g. green, black, golden"], ["Size", "e.g. 14–16 mm"], ["Moisture", "e.g. ≤ 15%"], ["Count per 100 g", "e.g. 250–300"]],
  walnuts: [["Form", "e.g. in-shell or kernels"], ["Kernel colour", "e.g. light, extra light"], ["Size", "e.g. 30 mm+"], ["Moisture", "e.g. ≤ 8%"]],
  almonds: [["Variety", "e.g. Kashmiri, Mamra"], ["Form", "e.g. in-shell or kernels"], ["Count per oz", "e.g. 23–25"], ["Moisture", "e.g. ≤ 6%"]],
  makhana: [["Size", "e.g. 16 mm+ (6 suta)"], ["Pop ratio", "e.g. 95%+"], ["Moisture", "e.g. ≤ 8%"], ["Broken", "e.g. < 3%"]],
  groundnuts: [["Count per oz", "e.g. 40–50"], ["Grade", "e.g. HPS bold, Java, blanched"], ["Moisture", "e.g. ≤ 7%"], ["Aflatoxin", "e.g. < 4 ppb"]],
  "dried-apricots": [["Variety", "e.g. Raktsey Karpo"], ["Size", "e.g. 30–35 mm"], ["Moisture", "e.g. ≤ 18%"], ["Sulphur", "e.g. sulphur-free"]],
  "dry-coconut": [["Form", "e.g. cups, ball, desiccated"], ["Oil content", "e.g. ≥ 65%"], ["Moisture", "e.g. ≤ 6%"]],
  chironji: [["Grade", "e.g. A grade"], ["Moisture", "e.g. ≤ 8%"], ["Admixture", "e.g. < 1%"]],
  "dried-figs": [["Size / count", "e.g. 80–100 per kg"], ["Moisture", "e.g. ≤ 20%"], ["Colour", "e.g. golden"]],
};
