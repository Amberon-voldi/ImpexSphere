import { requestPasswordReset } from "@/app/actions/auth";
import { body, guard, stateResponse, toForm } from "@/lib/mobileApi";

/** Emails a password reset link (the reset itself happens on the website). */
export async function POST(req: Request) {
  return guard(async () => stateResponse(await requestPasswordReset(undefined, toForm({ email: (await body(req)).email }))));
}
