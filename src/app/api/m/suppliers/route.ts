import { guard, json } from "@/lib/mobileApi";
import { getSuppliers } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  return guard(async () => json({ suppliers: await getSuppliers() }));
}
