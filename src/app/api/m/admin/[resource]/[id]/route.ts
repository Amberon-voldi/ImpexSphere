import { setEnquiry, setListing, setRfq, setSupplier, setUser } from "@/app/actions/admin";
import { reviewOffer } from "@/app/actions/offers";
import { body, fail, json, toForm, withUser } from "@/lib/mobileApi";

const ACTIONS = {
  suppliers: { fn: setSupplier, fields: ["status", "level"] },
  listings: { fn: setListing, fields: ["status", "featured"] },
  rfqs: { fn: setRfq, fields: ["status"] },
  enquiries: { fn: setEnquiry, fields: ["status", "adminNote"] },
  users: { fn: setUser, fields: ["role", "disabled"] },
  offers: { fn: reviewOffer, fields: ["action", "adminNote"] },
} as const;

/**
 * Trade desk changes, through the website's admin actions:
 * suppliers {status, level} · listings {status, featured "1"/"0"} · rfqs {status} · enquiries {status, adminNote}
 * · users {role, disabled "1"/"0"} · offers {action "share"/"reject", adminNote}.
 */
export async function POST(req: Request, { params }: { params: Promise<{ resource: string; id: string }> }) {
  return withUser(async () => {
    const { resource, id } = await params;
    const a = ACTIONS[resource as keyof typeof ACTIONS];
    if (!a || !/^[0-9a-f-]{36}$/i.test(id)) return fail("Not found.", 404);
    const b = await body(req);
    const picked = Object.fromEntries(a.fields.filter((k) => k in b).map((k) => [k, typeof b[k] === "string" ? b[k] : String(b[k] ?? "")]));
    await a.fn(toForm({ id, ...picked }));
    return json({ ok: true });
  }, ["admin"]);
}
