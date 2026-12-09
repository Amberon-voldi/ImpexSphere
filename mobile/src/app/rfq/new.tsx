import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView } from "react-native";
import { Button, Chip, Choice, Field, H2, Notice, P, Row, Screen } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { INCOTERMS, useContactFields } from "@/lib/contact";
import { invalidate, useApi } from "@/lib/query";

/** Post a buying request (saved through the website's /api/rfq; the trade desk reviews it before it's public). */
export default function NewRfqScreen() {
  const params = useLocalSearchParams<{ commodity?: string }>();
  const { user } = useAuth();
  const { data } = useApi<{ categories: { slug: string; name: string; hue: string }[] }>("/api/m/rfqs");
  const { contact, set } = useContactFields();
  const [f, setF] = useState({ commodity: params.commodity ?? "", specs: "", quantity: "", destination: "", targetPrice: "", deliveryBy: "" });
  const [category, setCategory] = useState<string | null>(null);
  const [incoterm, setIncoterm] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ref, setRef] = useState<string | null>(null);
  const setField = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ ref: string }>("/api/rfq", { body: { ...f, ...contact, category: category ?? undefined, incoterm: incoterm ?? undefined } });
      setRef(r.ref);
      invalidate("/api/m/account");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (ref)
    return (
      <Screen>
        <H2>Request {ref} received</H2>
        <P muted style={{ marginTop: 8 }}>
          Our trade desk checks every request before matching it with suppliers. Offers appear in your account once they&apos;ve been reviewed.
        </P>
        <Row style={{ marginTop: 20 }}>
          {user && (
            <Button
              title="View request"
              onPress={() => {
                router.back();
                router.push(`/request/${ref}`);
              }}
            />
          )}
          <Button title="Done" variant="ghost" onPress={() => router.back()} />
        </Row>
      </Screen>
    );

  return (
    <Screen>
      <P muted style={{ marginBottom: 16 }}>Tell us what you need. Verified suppliers send priced offers, and our trade desk checks each one before you see it.</P>
      {error && <Notice tone="error">{error}</Notice>}
      <Field label="Commodity" value={f.commodity} onChangeText={setField("commodity")} placeholder="e.g. Turmeric fingers, Salem, 5% curcumin" />
      {data && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginBottom: 14 }}>
          {data.categories.map((c) => (
            <Chip key={c.slug} label={c.name} color={c.hue} active={category === c.slug} onPress={() => setCategory(category === c.slug ? null : c.slug)} />
          ))}
        </ScrollView>
      )}
      <Field label="Specifications (optional)" value={f.specs} onChangeText={setField("specs")} multiline placeholder="Moisture, purity, packing, certifications…" />
      <Row gap={10}>
        <Field label="Quantity" value={f.quantity} onChangeText={setField("quantity")} placeholder="e.g. 25 MT" style={{ flex: 1 }} />
        <Field label="Destination" value={f.destination} onChangeText={setField("destination")} placeholder="e.g. Jebel Ali, UAE" style={{ flex: 1 }} />
      </Row>
      <Choice label="Incoterm (optional)" options={INCOTERMS} value={incoterm} onChange={(v) => setIncoterm(incoterm === v ? null : v)} />
      <Row gap={10}>
        <Field label="Target price (optional)" value={f.targetPrice} onChangeText={setField("targetPrice")} placeholder="e.g. $2,400/MT" style={{ flex: 1 }} />
        <Field label="Needed by (optional)" value={f.deliveryBy} onChangeText={setField("deliveryBy")} placeholder="e.g. March 2027" style={{ flex: 1 }} />
      </Row>
      <H2 style={{ marginTop: 8, marginBottom: 12, fontSize: 17 }}>Your details</H2>
      <Row gap={10}>
        <Field label="Name" value={contact.name} onChangeText={set("name")} style={{ flex: 1 }} />
        <Field label="Company" value={contact.company} onChangeText={set("company")} style={{ flex: 1 }} />
      </Row>
      <Field label="Email" value={contact.email} onChangeText={set("email")} autoCapitalize="none" keyboardType="email-address" editable={!user} />
      <Field label="Phone / WhatsApp (optional)" value={contact.phone} onChangeText={set("phone")} keyboardType="phone-pad" />
      <Button title="Post request" onPress={submit} loading={busy} disabled={!f.commodity || !f.quantity || !f.destination} />
    </Screen>
  );
}
