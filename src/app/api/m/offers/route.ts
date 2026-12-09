import { submitOffer } from "@/app/actions/offers";
import { body, stateResponse, toForm, withUser } from "@/lib/mobileApi";

/**
 * A supplier's priced offer, on a buying request ({ rfq: ref }) or a quote request
 * on one of their listings ({ enquiry: id }). Fields as on the website's offer form.
 */
export async function POST(req: Request) {
  return withUser(async () => {
    const b = await body(req);
    const { rfq, enquiry, price, currency, unit, quantity, incoterm, port, leadTimeDays, validUntil, notes } = b;
    const r = await submitOffer(undefined, toForm({ rfq, enquiry, price, currency, unit, quantity, incoterm, port, leadTimeDays, validUntil, notes }));
    return stateResponse(r, { threadId: r?.threadId ?? null });
  });
}
