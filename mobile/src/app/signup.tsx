import * as Linking from "expo-linking";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, Switch, Text, View } from "react-native";
import { BrandLockup } from "@/components/brand";
import { Button, Choice, Field, H1, Notice, P, Row, Screen } from "@/components/ui";
import { webUrl } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { colors } from "@/lib/theme";

export default function SignupScreen() {
  const { signUp } = useAuth();
  const params = useLocalSearchParams<{ role?: string }>();
  const [role, setRole] = useState<"buyer" | "supplier">(params.role === "supplier" ? "supplier" : "buyer");
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "", company: "", city: "", state: "" });
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v });

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const user = await signUp({ ...f, role, terms });
      router.back();
      if (user.supplier) router.push("/dashboard");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <BrandLockup />
      <H1 style={{ marginTop: 20 }}>Create your account</H1>
      <P muted style={{ marginBottom: 20 }}>Free for buyers and suppliers.</P>
      <Choice
        label="I want to"
        options={[
          { value: "buyer", label: "Buy commodities" },
          { value: "supplier", label: "Sell as a supplier" },
        ]}
        value={role}
        onChange={setRole}
      />
      {error && <Notice tone="error">{error}</Notice>}
      <Field label="Your name" value={f.name} onChangeText={set("name")} autoComplete="name" textContentType="name" />
      <Field label="Email" value={f.email} onChangeText={set("email")} autoCapitalize="none" keyboardType="email-address" autoComplete="email" textContentType="emailAddress" />
      <Field label="Phone (optional)" value={f.phone} onChangeText={set("phone")} keyboardType="phone-pad" autoComplete="tel" />
      <Field label="Password" value={f.password} onChangeText={set("password")} secureTextEntry autoComplete="new-password" textContentType="newPassword" hint="At least 10 characters." />
      {role === "supplier" && (
        <View>
          <Field label="Company name" value={f.company} onChangeText={set("company")} />
          <Row gap={10}>
            <Field label="City" value={f.city} onChangeText={set("city")} style={{ flex: 1 }} />
            <Field label="State" value={f.state} onChangeText={set("state")} style={{ flex: 1 }} />
          </Row>
          <Notice tone="info">Your company starts as pending. Our team reviews it before your listings appear on the marketplace.</Notice>
        </View>
      )}
      <Row style={{ marginBottom: 18 }} gap={12}>
        <Switch value={terms} onValueChange={setTerms} trackColor={{ true: colors.gold }} />
        <Text style={{ color: colors.ink2, flex: 1 }}>
          I accept the{" "}
          <Text style={{ color: colors.gold }} onPress={() => Linking.openURL(webUrl("/about"))}>
            terms
          </Text>{" "}
          of ImpexSphere.
        </Text>
      </Row>
      <Button title="Create account" onPress={submit} loading={busy} disabled={!terms} />
      <Pressable onPress={() => router.replace("/login")} style={{ marginTop: 18, alignSelf: "center" }}>
        <Text style={{ color: colors.ink2 }}>
          Already have an account? <Text style={{ color: colors.gold, fontWeight: "700" }}>Sign in</Text>
        </Text>
      </Pressable>
    </Screen>
  );
}
