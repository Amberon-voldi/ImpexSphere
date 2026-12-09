import { after } from "next/server";
import { fail, guard, json } from "@/lib/mobileApi";
import { countView, getListing } from "@/lib/queries";

export const dynamic = "force-dynamic";

/** One listing with its specification, supplier and related offers. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  return guard(async () => {
    const { slug } = await params;
    const l = await getListing(slug);
    if (!l) return fail("This listing isn't available.", 404);
    after(() => countView(l.id).catch(() => {}));
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { categoryId, ...listing } = l;
    return json({ listing });
  });
}
