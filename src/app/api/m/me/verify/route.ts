import { resendVerification } from "@/app/actions/auth";
import { stateResponse, withUser } from "@/lib/mobileApi";

/** Re-send the email confirmation link. */
export async function POST() {
  return withUser(async () => stateResponse(await resendVerification()));
}
