import { saveListing } from "@/app/actions/supplier";
import { body, listingForm, stateResponse, withUser } from "@/lib/mobileApi";

/** Create a listing (same rules as the website's listing editor). */
export async function POST(req: Request) {
  return withUser(async () => stateResponse(await saveListing(undefined, listingForm(await body(req)))), ["supplier", "admin"]);
}
