/** Shapes returned by the website's /api/m endpoints. */
export type Level = "listed" | "verified" | "trusted";
export type Role = "buyer" | "supplier" | "admin";

export type User = {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: Role;
  emailVerified: boolean;
  supplier: { id: string; name: string; slug: string; status: "pending" | "approved" | "suspended" } | null;
};

export type CardListing = {
  id: string;
  slug: string;
  title: string;
  form: string;
  origin: string;
  grade: string | null;
  price: number;
  moqKg: number;
  stockKg: number;
  leadTimeDays: number;
  incoterms: string[];
  certifications: string[];
  labReport: boolean;
  featured: boolean;
  views: number;
  isSample: boolean;
  updatedAt: string;
  supplier: { slug: string; name: string; city: string; state: string; level: Level; rating: number | null };
  category: { slug: string; name: string; hue: string; shape: string };
};

export type ListingDetail = CardListing & {
  summary: string;
  variety: string | null;
  packing: string | null;
  specs: [string, string][];
  status: string;
  supplierFull: {
    about: string;
    sinceYear: number | null;
    responseHours: number | null;
    completedTrades: number;
    certifications: string[];
    capabilities: string[];
  };
  related: CardListing[];
};

export type Category = {
  slug: string;
  name: string;
  group: string;
  blurb: string;
  hue: string;
  shape: string;
  count: number;
  minPrice: number | null;
};

export type SupplierCard = {
  slug: string;
  name: string;
  city: string;
  state: string;
  about: string;
  level: Level;
  sinceYear: number | null;
  rating: number | null;
  responseHours: number | null;
  completedTrades: number;
  certifications: string[];
  isSample: boolean;
  listingCount: number;
  categories: string[];
  hues: string[];
  categorySlugs: string[];
};

export type PublicRfq = {
  ref: string;
  commodity: string;
  specs: string | null;
  quantity: string;
  destination: string;
  incoterm: string | null;
  targetPrice: string | null;
  deliveryBy: string | null;
  createdAt: string;
  isSample: boolean;
  category: { slug: string; name: string; hue: string } | null;
};

export type OfferStatus = "submitted" | "shared" | "accepted" | "declined" | "withdrawn" | "rejected";

export type OfferView = {
  id: string;
  ref: string;
  price: number;
  currency: "USD" | "INR";
  unit: "MT" | "kg";
  quantity: string;
  incoterm: string | null;
  port: string | null;
  leadTimeDays: number | null;
  validUntil: string | null;
  notes: string | null;
  status: OfferStatus;
  buyerNote: string | null;
  adminNote?: string | null;
  supplierName: string;
  supplierSlug: string | null;
  usdMt: number;
  createdAt: string;
  threadId?: string | null;
};

export type Message = { id: string; role: "buyer" | "supplier" | "admin" | "system"; mine: boolean; author: string; body: string; at: string };

export type ThreadSummary = {
  id: string;
  subject: string;
  lastMessageAt: string;
  supplierName: string | null;
  offerStatus: OfferStatus | null;
  unread: number;
  preview: string | null;
  previewRole: string | null;
  as: "buyer" | "supplier" | "admin" | null;
};

export type ThreadDetail = {
  thread: {
    id: string;
    subject: string;
    as: "buyer" | "supplier" | "admin" | null;
    supplierName: string | null;
    supplierSlug: string | null;
    buyerLabel: string;
    closed: boolean;
    enquiry: {
      id: string;
      quantity: string | null;
      country: string | null;
      incoterm: string | null;
      message: string | null;
      listingTitle: string | null;
      listingSlug: string | null;
      listingPrice: number | null;
      name?: string;
      company?: string;
      email?: string;
    } | null;
    rfq: {
      ref: string;
      commodity: string;
      quantity: string;
      destination: string;
      incoterm: string | null;
      targetPrice: string | null;
      specs: string | null;
      status: string;
      buyerName?: string;
      buyerCompany?: string;
      buyerEmail?: string;
    } | null;
  };
  offers: OfferView[];
  messages: Message[];
};

export type ListingStatus = "draft" | "active" | "paused" | "sold_out";

export type Dashboard = {
  company: { name: string; slug: string; status: "pending" | "approved" | "suspended"; level: Level; city: string; state: string } | null;
  stats: { active: number; total: number; views: number; stock: number; stale: number; quotes30: number };
  analytics: {
    daily: { d: string; views: number }[];
    perListing: { id: string; title: string; views30: number; quotes30: number; samples30: number }[];
  };
  listings: {
    id: string;
    slug: string;
    title: string;
    price: number;
    stockKg: number;
    moqKg: number;
    status: ListingStatus;
    views: number;
    updatedAt: string;
    category: { slug: string; name: string; hue: string };
    quotes: number;
  }[];
  quotes: {
    id: string;
    createdAt: string;
    status: string;
    quantity: string | null;
    country: string | null;
    incoterm: string | null;
    message: string | null;
    service: string | null;
    listing: { id: string; title: string; slug: string; price: number };
    threadId: string | null;
    quotes: number;
  }[];
  rfqs: {
    id: string;
    ref: string;
    commodity: string;
    specs: string | null;
    quantity: string;
    destination: string;
    incoterm: string | null;
    targetPrice: string | null;
    deliveryBy: string | null;
    createdAt: string;
    category: { name: string; hue: string } | null;
    match: boolean;
    offer: { id: string; ref: string; status: OfferStatus; threadId: string | null } | null;
  }[];
  offers: { id: string; ref: string; status: OfferStatus; summary: string; createdAt: string; on: string; threadId: string | null }[];
};
