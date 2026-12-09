import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState, type ReactNode } from "react";
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import { colors } from "@/lib/theme";

// ---------- Reduce motion ----------

let reduceMotion = false;
AccessibilityInfo.isReduceMotionEnabled()
  .then((v) => (reduceMotion = v))
  .catch(() => {});
AccessibilityInfo.addEventListener("reduceMotionChanged", (v) => (reduceMotion = v));
/** True when the user asked the OS for less motion. */
export const prefersReducedMotion = () => reduceMotion;

// ---------- Haptics ----------

const safe = (p: Promise<unknown>) => void p.catch(() => {});
export const haptic = {
  /** A light tap, for buttons and cards. */
  tap: () => Platform.OS !== "web" && safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** A selection tick, for chips, toggles and tabs. */
  select: () => Platform.OS !== "web" && safe(Haptics.selectionAsync()),
  /** Something worked (saved, sent). */
  success: () => Platform.OS !== "web" && safe(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
};

// ---------- Press feedback ----------

/** A Pressable that shrinks slightly while held and springs back, with a light haptic. */
export function PressableScale({
  children,
  style,
  scaleTo = 0.97,
  haptics = true,
  onPress,
  ...rest
}: Omit<PressableProps, "style" | "children"> & { children: ReactNode; style?: StyleProp<ViewStyle>; scaleTo?: number; haptics?: boolean }) {
  const [scale] = useState(() => new Animated.Value(1));
  const to = (v: number) => !reduceMotion && Animated.spring(scale, { toValue: v, useNativeDriver: true, speed: 40, bounciness: v === 1 ? 6 : 0 }).start();
  return (
    <Pressable
      {...rest}
      onPress={(e) => {
        if (haptics) haptic.tap();
        onPress?.(e);
      }}
      onPressIn={(e) => (to(scaleTo), rest.onPressIn?.(e))}
      onPressOut={(e) => (to(1), rest.onPressOut?.(e))}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

// ---------- Entrances ----------

/** Fades and lifts its children in when first shown. `index` staggers items in a list (first 8 only). */
export function FadeIn({ children, index = 0, delay = 0, from = 14, style }: { children: ReactNode; index?: number; delay?: number; from?: number; style?: StyleProp<ViewStyle> }) {
  const [t] = useState(() => new Animated.Value(reduceMotion ? 1 : 0));
  useEffect(() => {
    if (reduceMotion) return;
    Animated.timing(t, {
      toValue: 1,
      duration: 420,
      delay: delay + Math.min(index, 8) * 55,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [t, delay, index]);
  return (
    <Animated.View style={[style, { opacity: t, transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

// ---------- Skeletons ----------

/** One shared shimmer clock for every skeleton on screen. */
const shimmer = new Animated.Value(0);
let shimmerUsers = 0;
let shimmerLoop: Animated.CompositeAnimation | null = null;
function useShimmer() {
  useEffect(() => {
    if (shimmerUsers++ === 0 && !reduceMotion) {
      shimmer.setValue(0);
      shimmerLoop = Animated.loop(Animated.timing(shimmer, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }));
      shimmerLoop.start();
    }
    return () => {
      if (--shimmerUsers === 0) shimmerLoop?.stop();
    };
  }, []);
  return shimmer;
}

/** A placeholder block with a moving sheen. */
export function Skeleton({ width = "100%", height = 14, radius = 8, style }: { width?: number | `${number}%`; height?: number; radius?: number; style?: StyleProp<ViewStyle> }) {
  const t = useShimmer();
  const [w, setW] = useState(300);
  return (
    <View
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={[{ width, height, borderRadius: radius, backgroundColor: colors.panel2, overflow: "hidden" }, style]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: t.interpolate({ inputRange: [0, 1], outputRange: [-w, w] }) }] }]}>
        <LinearGradient colors={["transparent", "rgba(255,255,255,0.06)", "transparent"]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
    </View>
  );
}
