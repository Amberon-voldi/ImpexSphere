import { sendMessage } from "@/app/actions/offers";
import { loadMessages, markRead, offerViews } from "@/lib/messaging";
import { body, fail, json, withUser } from "@/lib/mobileApi";

export const dynamic = "force-dynamic";

/**
 * A conversation: its context, offers and messages (all, or only those after `?after=ISO`
 * for live updates). Marks it read. Buyer contact details are only included for the trade desk.
 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return withUser(async (user) => {
    const { id } = await params;
    const afterRaw = new URL(req.url).searchParams.get("after");
    const after = afterRaw ? new Date(afterRaw) : undefined;
    const data = await loadMessages(user, id, after && !isNaN(+after) ? after : undefined);
    if (!data) return fail("Conversation not found.", 404);
    if (data.messages.length) await markRead(user, id);
    const t = data.thread;
    const desk = t.as === "admin";
    const offers = (await offerViews(t.offers)).map((o) => (desk ? o : { ...o, adminNote: null }));
    const closed = !!t.offerId && t.offers.length > 0 && ["withdrawn", "rejected"].includes(t.offers[0].status);
    return json({
      thread: {
        id: t.id,
        subject: t.subject,
        as: t.as,
        supplierName: t.supplierName,
        supplierSlug: t.supplierStatus === "approved" ? t.supplierSlug : null,
        buyerLabel: t.buyerLabel,
        closed,
        enquiry: t.enquiry && {
          id: t.enquiry.id,
          quantity: t.enquiry.quantity,
          country: t.enquiry.country,
          incoterm: t.enquiry.incoterm,
          message: t.enquiry.message,
          listingTitle: t.enquiry.listingTitle,
          listingSlug: t.enquiry.listingSlug,
          listingPrice: t.enquiry.listingPrice,
          ...(desk && { name: t.enquiry.name, company: t.enquiry.company, email: t.enquiry.email }),
        },
        rfq: t.rfq && {
          ref: t.rfq.ref,
          commodity: t.rfq.commodity,
          quantity: t.rfq.quantity,
          destination: t.rfq.destination,
          incoterm: t.rfq.incoterm,
          targetPrice: t.rfq.targetPrice,
          specs: t.rfq.specs,
          status: t.rfq.status,
          ...(desk && { buyerName: t.rfq.buyerName, buyerCompany: t.rfq.buyerCompany, buyerEmail: t.rfq.buyerEmail }),
        },
      },
      offers,
      messages: data.messages,
    });
  });
}

/** Send a message: { body }. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return withUser(async () => {
    const b = await body(req);
    const r = await sendMessage((await params).id, typeof b.body === "string" ? b.body : "");
    if (r.error) return fail(r.error);
    return json({ message: r.message ?? null });
  });
}
