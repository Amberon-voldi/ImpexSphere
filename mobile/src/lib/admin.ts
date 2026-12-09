/** Labels shared by the admin console screens. */
export const KIND: Record<string, string> = {
  listing_quote: "Quote request",
  rfq_offer: "RFQ offer",
  supplier_application: "Supplier application",
  contact: "Contact",
};

export const ADMIN_LISTS = {
  offers: { title: "Offers", statuses: [["submitted", "To review"], ["shared", "Shared"], ["accepted", "Accepted"], ["declined", "Declined"], ["rejected", "Not shared"], ["withdrawn", "Withdrawn"]] },
  enquiries: { title: "Enquiries", statuses: [["new", "New"], ["in_progress", "In progress"], ["closed", "Closed"], ["spam", "Spam"]] },
  suppliers: { title: "Suppliers", statuses: [["pending", "Pending"], ["approved", "Approved"], ["suspended", "Suspended"]] },
  rfqs: { title: "Buying requests", statuses: [["pending", "Pending review"], ["open", "Open"], ["closed", "Closed"], ["spam", "Spam"]] },
  listings: { title: "Listings", statuses: [["active", "Active"], ["draft", "Draft"], ["paused", "Paused"], ["sold_out", "Sold out"]] },
  users: { title: "Users", statuses: [] },
} as const satisfies Record<string, { title: string; statuses: readonly (readonly [string, string])[] }>;

export type AdminResource = keyof typeof ADMIN_LISTS;
