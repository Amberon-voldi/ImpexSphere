import { updateCompany } from "@/app/actions/supplier";
import { body, fail, json, stateResponse, toForm, withUser } from "@/lib/mobileApi";
import { getSupplierRow } from "@/lib/supplierData";

export const dynamic = "force-dynamic";

export async function GET() {
  return withUser(async (user) => {
    const c = user.supplier && (await getSupplierRow(user.supplier.id));
    if (!c) return fail("This account has no supplier company.", 403);
    return json({
      company: {
        name: c.name, slug: c.slug, city: c.city, state: c.state, about: c.about, sinceYear: c.sinceYear, contactEmail: c.contactEmail,
        capabilities: c.capabilities, certifications: c.certifications, status: c.status, level: c.level,
      },
    });
  }, ["supplier", "admin"]);
}

/** Save the company profile (lists as comma-separated text, like the website). */
export async function PATCH(req: Request) {
  return withUser(async () => {
    const b = await body(req);
    const { name, city, state, about, sinceYear, contactEmail } = b;
    const joined = (v: unknown) => (Array.isArray(v) ? v.join(", ") : v);
    return stateResponse(
      await updateCompany(undefined, toForm({ name, city, state, about, sinceYear, contactEmail, capabilities: joined(b.capabilities), certifications: joined(b.certifications) })),
    );
  }, ["supplier", "admin"]);
}
