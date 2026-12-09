import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Button, Choice, Field, H2, Notice, P, Row, Screen } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { INCOTERMS, useContactFields } from "@/lib/contact";
import { invalidate } from "@/lib/query";

/** Quote or sample request on a listing (saved through the website's /api/enquiry). */
export default function QuoteScreen() {
  const { listing, title, mode } = useLocalSearchParams<{ listing: string; title: string; mode: "quote" | "sample" }>();
  const sample = mode === "sample";
  const { user } = useAuth();
  const { contact, set } = useContactFields();
  const [quantity, setQuantity] = useState("");
  const [country, setCountry] = useState("");
  const [incoterm, setIncoterm] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ threadId: string | null }>("/api/enquiry", {
        body: {
          kind: "listing_quote",
          listing,
          ...contact,
          quantity: sample ? "Sample" : quantity,
          country,
          incoterm: sample ? undefined : (incoterm ?? undefined),
          message,
          service: sample ? "sample" : undefined,
        },
      });
      invalidate("/api/m/account", "/api/m/threads", "/api/m/me");
      if (r.threadId) {
        router.back();
        router.push(`/thread/${r.threadId}`);
      } else setDone(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (done)
    return (
      <Screen>
        <H2>{sample ? "Sample requested" : "Quote requested"}</H2>
        <P muted style={{ marginTop: 8 }}>
          {sample
            ? "The supplier and our trade desk will confirm the sample size, courier cost and dispatch date."
            : "Our trade desk will confirm a firm price, usually within one working day. Create an account with this email to follow the conversation in the app."}
        </P>
        <Button title="Done" style={{ marginTop: 20 }} onPress={() => router.back()} />
      </Screen>
    );

  return (
    <Screen>
      <Stack.Screen options={{ title: sample ? "Request a sample" : "Request a quote" }} />
      <P muted style={{ marginBottom: 16 }}>{title}</P>
      {error && <Notice tone="error">{error}</Notice>}
      {!sample && <Field label="Quantity" value={quantity} onChangeText={setQuantity} placeholder="e.g. 20 MT, one 20ft container" />}
      <Field label={sample ? "Ship the sample to (city, country)" : "Destination country"} value={country} onChangeText={setCountry} placeholder={sample ? "e.g. Rotterdam, Netherlands" : "e.g. UAE"} />
      {!sample && <Choice label="Incoterm (optional)" options={INCOTERMS} value={incoterm} onChange={(v) => setIncoterm(incoterm === v ? null : v)} />}
      <Field label="Notes (optional)" value={message} onChangeText={setMessage} multiline placeholder={sample ? "Anything the supplier should know" : "Specs, packing, delivery window…"} />
      <H2 style={{ marginTop: 8, marginBottom: 12, fontSize: 17 }}>Your details</H2>
      <Row gap={10}>
        <Field label="Name" value={contact.name} onChangeText={set("name")} style={{ flex: 1 }} />
        <Field label="Company" value={contact.company} onChangeText={set("company")} style={{ flex: 1 }} />
      </Row>
      <Field label="Email" value={contact.email} onChangeText={set("email")} autoCapitalize="none" keyboardType="email-address" editable={!user} />
      <Field label="Phone / WhatsApp (optional)" value={contact.phone} onChangeText={set("phone")} keyboardType="phone-pad" />
      <Button title={sample ? "Request sample" : "Request quote"} onPress={submit} loading={busy} />
      <P muted style={{ marginTop: 12, fontSize: 12.5 }}>Your contact details are shared only with the ImpexSphere trade desk.</P>
    </Screen>
  );
}
