import { router } from "expo-router";
import { View } from "react-native";
import { colors } from "@/lib/theme";
import { Button, H2, Ionicons, type IconName, P, Row } from "./ui";

export function SignInPrompt({ icon, title, body }: { icon: IconName; title: string; body: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center", padding: 28 }}>
      <Ionicons name={icon} size={44} color={colors.gold} />
      <H2 style={{ marginTop: 14, textAlign: "center" }}>{title}</H2>
      <P muted style={{ textAlign: "center", marginTop: 6 }}>
        {body}
      </P>
      <Row style={{ marginTop: 20 }}>
        <Button title="Sign in" onPress={() => router.push("/login")} />
        <Button title="Create account" variant="ghost" onPress={() => router.push("/signup")} />
      </Row>
    </View>
  );
}
