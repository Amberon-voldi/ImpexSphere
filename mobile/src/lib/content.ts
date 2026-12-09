/** Fixed copy, mirroring the website (src/lib/content.ts, /about and /sell). */
export const site = {
  name: "ImpexSphere",
  company: "SP International Private Limited",
  companyUrl: "https://spinternationalpvtltd.com",
};

export const verticals = [
  { key: "A", title: "Import–export trading", body: "We source and export under our own name, and buy only after an overseas buyer has ordered and paid an advance." },
  { key: "B", title: "B2B commodity marketplace", body: "Verified suppliers list prices, stock, MOQs and lab reports. Buyers discover, compare and request quotes." },
  { key: "C", title: "Export enablement", body: "No export licence? We buy from you in a genuine domestic sale and export as seller of record." },
  { key: "D", title: "Logistics & trade support", body: "Already exporting? We coordinate packaging, freight, documentation, customs brokers and forwarders for a fee." },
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
  { title: "Verified suppliers", body: "Suppliers are checked before and while they list, starting with those we've already traded with." },
  { title: "Fresh data", body: "Suppliers update price, stock and specifications whenever anything material changes." },
  { title: "Traceable quality", body: "Lab reports and specifications travel with each lot, so buyers can judge quality before enquiring." },
];

export const phases = [
  { title: "Establish trading", body: "Selected spices, reliable buyers, repeatable QC and export." },
  { title: "Structured supplier network", body: "Locations, prices, quantities, MOQs and quality documents on record." },
  { title: "Marketplace launch", body: "Supplier profiles, listings, enquiries and quote requests." },
  { title: "Subscriptions & services", body: "Supplier and buyer tiers, stronger verification tools." },
  { title: "New categories & markets", body: "More commodity sectors and destination countries." },
];

export const problems: [string, string][] = [
  ["Supplier information is scattered across brokers, markets and contacts", "One network of verified supplier profiles and live listings"],
  ["Current prices and stock are hard to get", "Listings suppliers update when price, stock or specifications change"],
  ["Verified quality documentation is scarce", "Lab reports and traceable quality documents attached to each lot"],
  ["Cross-border trade is operationally complex", "Sourcing, export execution and logistics under one roof"],
  ["Small suppliers lack export registrations and expertise", "We buy domestically and export under our own name"],
];

export const perks = [
  { icon: "globe-outline", title: "Reach importers worldwide", body: "Your offers appear to buyers in the Gulf, Europe, the Americas and Asia, with your prices, stock and specs." },
  { icon: "boat-outline", title: "Export without a licence", body: "We buy from you in a genuine domestic sale and export as seller of record. You get paid in rupees." },
  { icon: "document-text-outline", title: "Paperwork handled", body: "Packaging, freight, phytosanitary, COO, customs and banking coordinated by our trade desk." },
  { icon: "flash-outline", title: "Matched buying requests", body: "We route open RFQs that fit your grades and capacity straight to you." },
] as const;

export const checks = [
  "GST registration and company documents",
  "FSSAI licence and Spices Board registration where applicable",
  "Facility and processing capability (cleaning, sortex, grinding, storage)",
  "Lab reports for recent lots (moisture, purity, aflatoxin, pesticide residues)",
  "Trade references, or a trial lot with our trade desk",
];

export const supplierServices = ["Export enablement (no licence)", "Logistics & trade support", "Marketplace listing only"];
