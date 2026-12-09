import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Button, Choice, Field, Notice, P, Row, Screen } from "@/components/ui";
import { api } from "@/lib/api";
import { INCOTERMS } from "@/lib/contact";
import { invalidate } from "@/lib/query";

const inDays = (n: number) => new Date(Date.now() + n * 86400_000).toISOString().slice(0, 10);

/** A supplier's priced offer on a buying request (rfq) or a quote request on their listing (enquiry). */
export default function OfferScreen() {
  const { rfq, enquiry, title } = useLocalSearchParams<{ rfq?: string; enquiry?: string; title?: string }>();
  const [currency, setCurrency] = useState<"USD" | "INR">("USD");
  const [unit, setUnit] = useState<"MT" | "kg">("MT");
  const [incoterm, setIncoterm] = useState<string | null>("FOB");
  const [f, setF] = useState({ price: "", quantity: "", port: "", leadTimeDays: "", validUntil: inDays(14), notes: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });

  const submit = async () => {
    if (f.validUntil && !/^\d{4}-\d{2}-\d{2}$/.test(f.validUntil)) return setError("Enter the validity date as YYYY-MM-DD.");
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ ok: string; threadId: string | null }>("/api/m/offers", {
        body: { rfq, enquiry, currency, unit, incoterm: incoterm ?? "", ...f },
      });
      invalidate("/api/m/dashboard", "/api/m/threads", "/api/m/rfqs/");
      router.back();
      if (r.threadId && rfq) router.push(`/thread/${r.threadId}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      {title ? <P muted style={{ marginBottom: 14 }}>{title}</P> : null}
      {error && <Notice tone="error">{error}</Notice>}
      <Row gap={10} style={{ alignItems: "flex-start" }}>
        <Field label="Price" value={f.price} onChangeText={set("price")} keyboardType="decimal-pad" placeholder={currency === "USD" ? "e.g. 2450" : "e.g. 185"} style={{ flex: 1 }} />
        <Choice label="Per" options={["MT", "kg"] as const} value={unit} onChange={setUnit} />
      </Row>
      <Choice label="Currency" options={[{ value: "USD", label: "US$" }, { value: "INR", label: "₹ INR" }] as const} value={currency} onChange={setCurrency} />
      <Field label="Quantity you can supply" value={f.quantity} onChangeText={set("quantity")} placeholder="e.g. 25 MT" />
      <Choice label="Incoterm" options={INCOTERMS} value={incoterm} onChange={(v) => setIncoterm(incoterm === v ? null : v)} />
      <Row gap={10}>
        <Field label="Port (optional)" value={f.port} onChangeText={set("port")} placeholder="e.g. Nhava Sheva" style={{ flex: 1 }} />
        <Field label="Dispatch (days)" value={f.leadTimeDays} onChangeText={set("leadTimeDays")} keyboardType="number-pad" placeholder="e.g. 15" style={{ flex: 1 }} />
      </Row>
      <Field label="Valid until (YYYY-MM-DD)" value={f.validUntil} onChangeText={set("validUntil")} autoCapitalize="none" />
      <Field label="Notes (optional)" value={f.notes} onChangeText={set("notes")} multiline placeholder="Specs, packing, payment terms…" />
      <Button title="Send offer" icon="paper-plane-outline" onPress={submit} loading={busy} disabled={!f.price || !f.quantity} />
      <P muted style={{ marginTop: 12, fontSize: 12.5 }}>The ImpexSphere trade desk reviews every offer before the buyer sees it.</P>
    </Screen>
  );
}
