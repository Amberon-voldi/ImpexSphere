import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { FormHeading, LeadForm } from "@/components/LeadForm";
import { Choice, Field, Screen } from "@/components/ui";
import { INCOTERMS } from "@/lib/contact";

/** A supplier without an account answers a buying request; the trade desk follows up (same as the website's form). */
export default function RfqRespondScreen() {
  const { ref, title } = useLocalSearchParams<{ ref: string; title?: string }>();
  const [location, setLocation] = useState("");
  const [quantity, setQuantity] = useState("");
  const [incoterm, setIncoterm] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  return (
    <Screen>
      <FormHeading title={title ?? ref} body="Tell the trade desk what you can supply. We'll check it and get back to you before anything goes to the buyer." />
      <LeadForm
        kind="rfq_offer"
        extra={{ rfq: ref, location, quantity, incoterm: incoterm ?? undefined, message }}
        canSubmit={!!location.trim() && !!message.trim()}
        submitLabel="Send details"
        done={["Details sent", "Our trade desk will contact you about this request."]}
        fields={
          <>
            <Field label="Your location (city, state)" value={location} onChangeText={setLocation} placeholder="e.g. Unjha, Gujarat" />
            <Field label="Quantity you can supply" value={quantity} onChangeText={setQuantity} placeholder="e.g. 25 MT" />
            <Choice label="Incoterm (optional)" options={INCOTERMS} value={incoterm} onChange={(v) => setIncoterm(incoterm === v ? null : v)} />
            <Field label="Your offer" value={message} onChangeText={setMessage} multiline placeholder="Price, grade, packing, dispatch time…" />
          </>
        }
      />
    </Screen>
  );
}
