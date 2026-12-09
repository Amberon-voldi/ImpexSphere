import { router } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import { LevelBadge } from "@/components/market";
import { Button, ErrorState, Field, Loading, Notice, Row, s, Screen, StatusPill } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { invalidate, useApi } from "@/lib/query";
import type { Level } from "@/lib/types";

type Company = {
  name: string; slug: string; city: string; state: string; about: string; sinceYear: number | null; contactEmail: string | null;
  capabilities: string[]; certifications: string[]; status: "pending" | "approved" | "suspended"; level: Level;
};

/** The supplier's public company profile. */
export default function CompanyScreen() {
  const { data, error, isLoading, refresh } = useApi<{ company: Company }>("/api/m/dashboard/company");
  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorState error={error} onRetry={refresh} />;
  return <CompanyForm company={data.company} />;
}

function CompanyForm({ company: c }: { company: Company }) {
  const { reload } = useAuth();
  const [f, setF] = useState<Record<string, string>>({
    name: c.name, city: c.city, state: c.state, about: c.about, sinceYear: c.sinceYear ? String(c.sinceYear) : "",
    contactEmail: c.contactEmail ?? "", capabilities: c.capabilities.join(", "), certifications: c.certifications.join(", "),
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const set = (k: string) => (v: string) => setF({ ...f, [k]: v });

  const save = async () => {
    setBusy(true);
    setErr(null);
    try {
      await api("/api/m/dashboard/company", { method: "PATCH", body: f });
      invalidate("/api/m/dashboard", "/api/m/suppliers", "/api/m/listings", "/api/m/home");
      await reload().catch(() => {});
      router.back();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Row style={{ marginBottom: 14 }}>
        <StatusPill status={c.status} />
        <LevelBadge level={c.level} />
      </Row>
      {err && <Notice tone="error">{err}</Notice>}
      <Field label="Company name" value={f.name} onChangeText={set("name")} />
      <Row gap={10}>
        <Field label="City" value={f.city} onChangeText={set("city")} style={{ flex: 1 }} />
        <Field label="State" value={f.state} onChangeText={set("state")} style={{ flex: 1 }} />
      </Row>
      <Row gap={10}>
        <Field label="Operating since" value={f.sinceYear} onChangeText={set("sinceYear")} keyboardType="number-pad" placeholder="e.g. 1998" style={{ flex: 1 }} />
        <Field label="Contact email" value={f.contactEmail} onChangeText={set("contactEmail")} autoCapitalize="none" keyboardType="email-address" style={{ flex: 1.4 }} />
      </Row>
      <Field label="About" value={f.about} onChangeText={set("about")} multiline maxLength={2000} placeholder="What you grow or process, where, and for whom." />
      <Field label="Capabilities (comma separated)" value={f.capabilities} onChangeText={set("capabilities")} placeholder="Sortex cleaning, Steam sterilisation, Grinding" />
      <Field label="Certifications (comma separated)" value={f.certifications} onChangeText={set("certifications")} placeholder="FSSAI, Spices Board, ISO 22000" />
      <Text style={[s.fine, { marginBottom: 14 }]}>Buyers see this on your supplier profile. Verification level is set by the ImpexSphere team.</Text>
      <Button title="Save profile" onPress={save} loading={busy} disabled={!f.name || !f.city || !f.state} />
    </Screen>
  );
}
