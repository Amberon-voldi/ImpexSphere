import { useState } from "react";
import { useAuth } from "./auth";

/** Name / company / email / phone fields, prefilled from the signed-in account. */
export function useContactFields() {
  const { user } = useAuth();
  const [contact, setContact] = useState({
    name: user?.name ?? "",
    company: user?.supplier?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
  });
  const set = (k: keyof typeof contact) => (v: string) => setContact((c) => ({ ...c, [k]: v }));
  return { contact, set };
}

export const INCOTERMS = ["EXW", "FOB", "CFR", "CIF", "DAP"] as const;
