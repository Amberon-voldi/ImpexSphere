import { router } from "expo-router";
import { useState } from "react";
import { Pressable, Text } from "react-native";
import { BrandLockup } from "@/components/brand";
import { Button, Field, H1, Notice, P, Screen } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { colors } from "@/lib/theme";

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await signIn(email.trim(), password);
      router.back();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <BrandLockup />
      <H1 style={{ marginTop: 20 }}>Welcome back</H1>
      <P muted style={{ marginBottom: 20 }}>Sign in to your buyer or supplier account.</P>
      {error && <Notice tone="error">{error}</Notice>}
      <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" textContentType="username" />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" textContentType="password" onSubmitEditing={submit} returnKeyType="go" />
      <Button title="Sign in" onPress={submit} loading={busy} disabled={!email || !password} />
      <Pressable onPress={() => router.replace("/forgot")} style={{ marginTop: 18, alignSelf: "center" }}>
        <Text style={{ color: colors.gold }}>Forgot your password?</Text>
      </Pressable>
      <Pressable onPress={() => router.replace("/signup")} style={{ marginTop: 14, alignSelf: "center" }}>
        <Text style={{ color: colors.ink2 }}>
          New to ImpexSphere? <Text style={{ color: colors.gold, fontWeight: "700" }}>Create an account</Text>
        </Text>
      </Pressable>
    </Screen>
  );
}
