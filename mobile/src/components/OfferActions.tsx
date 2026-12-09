import { useState } from "react";
import { Alert, View } from "react-native";
import { api } from "@/lib/api";
import { money } from "@/lib/format";
import { invalidate } from "@/lib/query";
import type { OfferView } from "@/lib/types";
import { Button, Field, Notice, Row } from "./ui";

/** Accept / decline buttons for a buyer on a shared offer. */
export function OfferActions({ offer }: { offer: OfferView }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<"accept" | "decline" | null>(null);
  const [msg, setMsg] = useState<{ ok?: string; error?: string } | null>(null);
  const expired = !!offer.validUntil && new Date(offer.validUntil) < new Date();
  if (offer.status !== "shared") return null;

  const respond = (decision: "accept" | "decline") =>
    Alert.alert(
      decision === "accept" ? "Accept this offer?" : "Decline this offer?",
      decision === "accept"
        ? `${offer.supplierName} at ${money(offer.price, offer.currency)}/${offer.unit}. The trade desk will send the proforma invoice and payment terms.`
        : undefined,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: decision === "accept" ? "Accept" : "Decline",
          style: decision === "accept" ? "default" : "destructive",
          onPress: async () => {
            setBusy(decision);
            try {
              const r = await api<{ ok: string }>(`/api/m/offers/${offer.id}/respond`, { body: { decision, note } });
              setMsg({ ok: r.ok });
              invalidate("/api/m/account", "/api/m/threads");
            } catch (e) {
              setMsg({ error: (e as Error).message });
            } finally {
              setBusy(null);
            }
          },
        },
      ],
    );

  return (
    <View style={{ marginTop: 14 }}>
      {msg && <Notice tone={msg.ok ? "ok" : "error"}>{msg.ok ?? msg.error}</Notice>}
      <Field label="Note to the desk (optional)" value={note} onChangeText={setNote} placeholder="e.g. Please confirm packing" />
      <Row gap={10}>
        <Button title="Accept" icon="checkmark" style={{ flex: 1 }} disabled={expired} loading={busy === "accept"} onPress={() => respond("accept")} />
        <Button title="Decline" variant="ghost" style={{ flex: 1 }} loading={busy === "decline"} onPress={() => respond("decline")} />
      </Row>
    </View>
  );
}
