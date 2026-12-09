import { useState, type ReactNode } from "react";
import { View } from "react-native";
import { api } from "@/lib/api";
import { useContactFields } from "@/lib/contact";
import { Button, Field, H2, Notice, P, Row } from "./ui";

/**
 * A form posted to the website's /api/enquiry (contact, supplier application, offer from a
 * supplier without an account). `extra` are the kind-specific fields, `fields` renders them.
 */
export function LeadForm({
  kind,
  extra,
  fields,
  submitLabel,
  done,
  canSubmit = true,
}: {
  kind: "contact" | "supplier_application" | "rfq_offer";
  extra: Record<string, string | undefined>;
  fields: ReactNode;
  submitLabel: string;
  done: [string, string];
  canSubmit?: boolean;
}) {
  const { contact, set } = useContactFields();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await api("/api/enquiry", { body: { kind, ...contact, ...extra } });
      setSent(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (sent)
    return (
      <Notice tone="ok">
        {done[0]}. {done[1]}
      </Notice>
    );

  return (
    <View>
      {error && <Notice tone="error">{error}</Notice>}
      <Row gap={10}>
        <Field label="Full name" value={contact.name} onChangeText={set("name")} autoComplete="name" style={{ flex: 1 }} />
        <Field label="Company" value={contact.company} onChangeText={set("company")} style={{ flex: 1 }} />
      </Row>
      <Field label="Work email" value={contact.email} onChangeText={set("email")} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
      <Field label="Phone / WhatsApp (optional)" value={contact.phone} onChangeText={set("phone")} keyboardType="phone-pad" autoComplete="tel" />
      {fields}
      <Button title={submitLabel} onPress={submit} loading={busy} disabled={!canSubmit || !contact.name || !contact.company || !contact.email} />
    </View>
  );
}

export function FormHeading({ title, body }: { title: string; body?: string }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <H2>{title}</H2>
      {body && <P muted style={{ marginTop: 4 }}>{body}</P>}
    </View>
  );
}
