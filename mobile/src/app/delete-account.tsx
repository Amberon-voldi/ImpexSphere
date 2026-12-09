import { router, Stack } from "expo-router";
import { useState } from "react";
import { Alert, Linking, Text, View } from "react-native";
import { haptic } from "@/components/motion";
import { Button, Field, Ionicons, Notice, P, Row, s, Screen } from "@/components/ui";
import { api, webUrl } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { colors } from "@/lib/theme";

const POINTS = [
  "Your account, sign-in and saved settings are deleted straight away. This can't be undone.",
  "Your name, email, phone and device details are erased from your buying requests and enquiries, and open requests are closed.",
  "Messages you wrote stay in the conversation for the other party, no longer linked to you.",
  "If you're the only account for a supplier company, it comes off the marketplace with its listings. Its business records are kept for trade and tax purposes.",
];

export default function DeleteAccountScreen() {
  const { user, signOut } = useAuth();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const remove = async () => {
    setBusy(true);
    setError(null);
    try {
      await api("/api/m/me", { method: "DELETE", body: { password } });
      haptic.success();
      await signOut();
      router.dismissAll();
      Alert.alert("Account deleted", "Your account and the personal details linked to it have been deleted.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (!user) return null;
  const admin = user.role === "admin";

  return (
    <Screen>
      <Stack.Screen options={{ title: "Delete account" }} />
      <Text style={s.h2}>Delete {user.email}?</Text>
      <View style={{ gap: 10, marginTop: 14 }}>
        {POINTS.map((p) => (
          <Row key={p} gap={10} style={{ alignItems: "flex-start" }}>
            <Ionicons name="ellipse" size={6} color={colors.gold} style={{ marginTop: 8 }} />
            <P style={{ flex: 1 }}>{p}</P>
          </Row>
        ))}
      </View>
      <Text style={[s.fine, { marginTop: 12 }]} onPress={() => Linking.openURL(webUrl("/privacy"))}>
        More in our <Text style={{ color: colors.gold }}>privacy policy</Text>.
      </Text>

      <View style={{ marginTop: 24 }}>
        {admin ? (
          <Notice tone="info">Admin accounts can&apos;t be deleted in the app. Remove the email from ADMIN_EMAILS and ask another admin.</Notice>
        ) : (
          <>
            {error && <Notice tone="error">{error}</Notice>}
            <Field label="Your password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" />
            <Field label="Type DELETE to confirm" value={confirm} onChangeText={setConfirm} autoCapitalize="characters" autoCorrect={false} />
            <Button
              title="Delete my account permanently"
              variant="danger"
              icon="trash-outline"
              loading={busy}
              disabled={!password || confirm.trim().toUpperCase() !== "DELETE"}
              onPress={remove}
            />
          </>
        )}
      </View>
    </Screen>
  );
}
