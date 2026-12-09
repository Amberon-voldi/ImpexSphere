import { router, Stack } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { FormHeading, LeadForm } from "@/components/LeadForm";
import { Button, Card, Choice, Eyebrow, Field, H1, H2, Ionicons, P, Row, s, Screen } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { checks, perks, supplierServices } from "@/lib/content";
import { useApi } from "@/lib/query";
import { colors } from "@/lib/theme";

export default function SellScreen() {
  const { user } = useAuth();
  const { data } = useApi<{ categories: { slug: string; name: string }[] }>("/api/m/rfqs");
  const [commodity, setCommodity] = useState<string | null>(null);
  const [location, setLocation] = useState("");
  const [capacity, setCapacity] = useState("");
  const [service, setService] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  return (
    <Screen>
      <Stack.Screen options={{ title: "Sell on ImpexSphere" }} />
      <Eyebrow>For suppliers</Eyebrow>
      <H1>Your harvest, the world&apos;s table.</H1>
      <P muted style={{ marginTop: 8 }}>
        List your spices and commodities on ImpexSphere. Whether you export already or have never shipped a container, we&apos;ll get your goods in front of serious buyers.
      </P>
      {user?.supplier ? (
        <Button title="Open your dashboard" icon="grid-outline" style={{ marginTop: 16 }} onPress={() => router.push("/dashboard")} />
      ) : (
        <Button title="Create supplier account" icon="arrow-forward" style={{ marginTop: 16 }} onPress={() => router.push({ pathname: "/signup", params: { role: "supplier" } })} />
      )}

      <View style={{ gap: 10, marginTop: 24 }}>
        {perks.map((p) => (
          <Card key={p.title}>
            <Row style={{ alignItems: "flex-start" }} gap={12}>
              <Ionicons name={p.icon} size={22} color={colors.gold} />
              <View style={{ flex: 1 }}>
                <Text style={s.h3}>{p.title}</Text>
                <P muted style={{ marginTop: 4 }}>{p.body}</P>
              </View>
            </Row>
          </Card>
        ))}
      </View>

      <View style={{ marginTop: 28 }}>
        <Eyebrow>Verification</Eyebrow>
      </View>
      <H2>What we check.</H2>
      <P muted style={{ marginTop: 6, marginBottom: 10 }}>
        Verification protects buyers and the suppliers who do things properly. Starting with suppliers we&apos;ve already traded with, every listing is reviewed before it goes live.
      </P>
      {checks.map((c) => (
        <Row key={c} style={{ alignItems: "flex-start", marginBottom: 8 }}>
          <Ionicons name="checkmark-circle" size={17} color={colors.up} />
          <Text style={[s.p, { flex: 1 }]}>{c}</Text>
        </Row>
      ))}

      <Card style={{ marginTop: 20 }}>
        <Text style={s.h3}>With a supplier account you can</Text>
        {["Manage prices and stock from your phone", "See quote and sample requests on your listings", "Send offers on importers' buying requests"].map((x) => (
          <Row key={x} style={{ marginTop: 8 }}>
            <Ionicons name="checkmark" size={16} color={colors.gold} />
            <Text style={s.p}>{x}</Text>
          </Row>
        ))}
      </Card>

      <Card style={{ marginTop: 12 }}>
        {!showForm ? (
          <>
            <Text style={s.h3}>Prefer to talk to us first?</Text>
            <P muted style={{ marginTop: 4 }}>Send your details and our team will call you.</P>
            <Button title="Send details" variant="ghost" small style={{ alignSelf: "flex-start", marginTop: 10 }} onPress={() => setShowForm(true)} />
          </>
        ) : (
          <>
            <FormHeading title="Tell us about your business" />
            <LeadForm
              kind="supplier_application"
              extra={{ commodity: commodity ?? undefined, location, capacity, service: service ?? undefined }}
              canSubmit={!!commodity && !!location && !!capacity && !!service}
              submitLabel="Send details"
              done={["Thanks, we've got your details", "Our supplier team will be in touch to start verification."]}
              fields={
                <>
                  <Choice label="Main commodity" options={[...(data?.categories.map((c) => c.name) ?? []), "Other"]} value={commodity} onChange={setCommodity} />
                  <Field label="Location (city, state)" value={location} onChangeText={setLocation} placeholder="e.g. Erode, Tamil Nadu" />
                  <Field label="Monthly capacity" value={capacity} onChangeText={setCapacity} placeholder="e.g. 200 MT" />
                  <Choice label="I'm looking for" options={supplierServices} value={service} onChange={setService} />
                </>
              }
            />
          </>
        )}
      </Card>
    </Screen>
  );
}
