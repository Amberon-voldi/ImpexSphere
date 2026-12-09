import { openQuoteThread } from "@/app/actions/offers";
import { fail, json, withUser } from "@/lib/mobileApi";

/** Opens (creating if needed) the conversation for a quote request on the supplier's listing. */
export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  return withUser(async () => {
    const id = await openQuoteThread((await params).id);
    return id ? json({ threadId: id }) : fail("Quote request not found.", 404);
  }, ["supplier", "admin"]);
}
