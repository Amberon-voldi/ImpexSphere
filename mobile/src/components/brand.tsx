import { Image, Text, View } from "react-native";
import { colors } from "@/lib/theme";

// The website's logo (public/logo.png) in light ink with the gold dot, for the dark app.
const WIDE = require("../../assets/logo-wide.png"); // IMPEXSPHERE on one line, 900 × 92
const STACKED = require("../../assets/logo-stacked.png"); // IMPEX over SPHERE, as on the app icon

/** The logo on one line, for headers. `size` is the letter height. */
export function Wordmark({ size = 18 }: { size?: number }) {
  const h = Math.round(size * 1.05);
  return <Image source={WIDE} style={{ width: Math.round((h * 900) / 92), height: h }} resizeMode="contain" accessibilityRole="header" accessibilityLabel="ImpexSphere" />;
}

/** IMPEX over SPHERE. */
export function StackedLogo({ width = 180 }: { width?: number }) {
  return <Image source={STACKED} style={{ width, height: Math.round((width * 294) / 600) }} resizeMode="contain" accessibilityLabel="ImpexSphere" />;
}

/** Stacked logo + company line, for sign-in and the About page. */
export function BrandLockup() {
  return (
    <View style={{ alignItems: "center", marginTop: 8, marginBottom: 8 }}>
      <StackedLogo width={170} />
      <Text style={{ color: colors.muted, fontSize: 12.5, marginTop: 12, letterSpacing: 0.4 }}>by SP International Private Limited</Text>
    </View>
  );
}
