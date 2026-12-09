import { changePassword } from "@/app/actions/auth";
import { body, stateResponse, toForm, withUser } from "@/lib/mobileApi";

/** Change password; signs out every other device and the website. */
export async function POST(req: Request) {
  return withUser(async () => {
    const b = await body(req);
    return stateResponse(await changePassword(undefined, toForm({ current: b.current, password: b.password })));
  });
}
