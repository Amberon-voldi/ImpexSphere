import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps, ReactNode } from "react";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors, radius } from "@/lib/theme";
import { haptic, PressableScale, Skeleton } from "./motion";

export type IconName = ComponentProps<typeof Ionicons>["name"];
export { Ionicons };

// ---------- Layout ----------

/** A scrolling screen with pull-to-refresh and keyboard avoidance. */
export function Screen({
  children,
  onRefresh,
  refreshing = false,
  padded = true,
  style,
}: {
  children: ReactNode;
  onRefresh?: () => void;
  refreshing?: boolean;
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        contentContainerStyle={[padded && { padding: 16, paddingBottom: 40 }, style]}
        keyboardShouldPersistTaps="handled"
        refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.gold} colors={[colors.gold]} /> : undefined}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (onPress)
    return (
      <PressableScale onPress={onPress} accessibilityRole="button" style={[s.card, style]}>
        {children}
      </PressableScale>
    );
  return <View style={[s.card, style]}>{children}</View>;
}

export function Row({ children, style, gap = 8 }: { children: ReactNode; style?: StyleProp<ViewStyle>; gap?: number }) {
  return <View style={[{ flexDirection: "row", alignItems: "center", gap }, style]}>{children}</View>;
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <Row style={{ justifyContent: "space-between", marginTop: 24, marginBottom: 10 }}>
      <Text style={s.h2}>{title}</Text>
      {action && (
        <Pressable onPress={onAction} hitSlop={10}>
          <Text style={{ color: colors.gold, fontWeight: "600" }}>{action} →</Text>
        </Pressable>
      )}
    </Row>
  );
}

// ---------- Text ----------

export function H1({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[s.h1, style]}>{children}</Text>;
}
export function H2({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[s.h2, style]}>{children}</Text>;
}
export function P({ children, style, muted, numberOfLines }: { children: ReactNode; style?: StyleProp<TextStyle>; muted?: boolean; numberOfLines?: number }) {
  return (
    <Text numberOfLines={numberOfLines} style={[s.p, muted && { color: colors.muted }, style]}>
      {children}
    </Text>
  );
}
export function Eyebrow({ children }: { children: ReactNode }) {
  return <Text style={s.eyebrow}>{children}</Text>;
}

// ---------- Controls ----------

export function Button({
  title,
  onPress,
  variant = "gold",
  icon,
  loading,
  disabled,
  small,
  style,
}: {
  title: string;
  onPress?: () => void;
  variant?: "gold" | "ghost" | "danger";
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const fg = variant === "gold" ? colors.onGold : variant === "danger" ? colors.down : colors.ink;
  const off = disabled || loading;
  const body = loading ? (
    <ActivityIndicator color={fg} size="small" />
  ) : (
    <>
      {icon && <Ionicons name={icon} size={small ? 15 : 18} color={fg} />}
      <Text style={{ color: fg, fontWeight: "700", fontSize: small ? 13 : 15 }}>{title}</Text>
    </>
  );
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      onPress={onPress}
      disabled={off}
      scaleTo={0.96}
      style={[
        s.btn,
        small && s.btnSm,
        variant === "gold" ? s.btnGold : s.btnGhost,
        variant === "danger" && { borderColor: "rgba(255,122,107,0.4)" },
        off && { opacity: 0.5 },
        style,
      ]}
    >
      {variant === "gold" && (
        <LinearGradient colors={[colors.gold2, colors.gold, "#b8924a"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[StyleSheet.absoluteFill, { borderRadius: 999 }]} />
      )}
      {body}
    </PressableScale>
  );
}

export function Field({ label, hint, style, ...input }: TextInputProps & { label: string; hint?: string; style?: StyleProp<ViewStyle> }) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={[{ marginBottom: 14 }, style]}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <TextInput
        accessibilityLabel={label || input.placeholder}
        placeholderTextColor={colors.muted}
        selectionColor={colors.gold}
        {...input}
        onFocus={(e) => (setFocus(true), input.onFocus?.(e))}
        onBlur={(e) => (setFocus(false), input.onBlur?.(e))}
        style={[s.input, input.multiline && { minHeight: 96, textAlignVertical: "top", paddingTop: 12 }, focus && { borderColor: colors.gold }]}
      />
      {hint && <Text style={[s.fine, { marginTop: 4 }]}>{hint}</Text>}
    </View>
  );
}

/** A row of choices (single select). */
export function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label?: string;
  options: readonly (T | { value: T; label: string })[];
  value: T | null | undefined;
  onChange: (v: T) => void;
}) {
  return (
    <View style={{ marginBottom: 14 }}>
      {label && <Text style={s.label}>{label}</Text>}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {options.map((o) => {
          const v = typeof o === "string" ? o : o.value;
          const l = typeof o === "string" ? o : o.label;
          return <Chip key={v} label={l} active={value === v} onPress={() => onChange(v)} />;
        })}
      </View>
    </View>
  );
}

export function Chip({ label, active, onPress, color }: { label: string; active?: boolean; onPress?: () => void; color?: string }) {
  const body = (
    <View style={[s.chip, active && { backgroundColor: colors.gold, borderColor: colors.gold }]}>
      {color && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />}
      <Text style={{ color: active ? colors.onGold : colors.ink2, fontSize: 13, fontWeight: active ? "700" : "500" }}>{label}</Text>
    </View>
  );
  return onPress ? (
    <Pressable onPress={() => (haptic.select(), onPress())} accessibilityRole="button" accessibilityState={{ selected: !!active }}>
      {body}
    </Pressable>
  ) : (
    body
  );
}

export function Tag({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "gold" | "up" | "down" | "info" }) {
  const c = { default: colors.ink2, gold: colors.gold, up: colors.up, down: colors.down, info: colors.info }[tone];
  return (
    <View style={[s.tag, { borderColor: tone === "default" ? colors.line2 : c + "66" }]}>
      <Text style={{ color: c, fontSize: 11.5, fontWeight: "600" }}>{children}</Text>
    </View>
  );
}

const STATUS: Record<string, { label: string; tone: "default" | "gold" | "up" | "down" | "info" }> = {
  submitted: { label: "In review", tone: "info" },
  in_review: { label: "In review", tone: "info" },
  pending: { label: "Pending", tone: "info" },
  shared: { label: "Shared", tone: "gold" },
  accepted: { label: "Accepted", tone: "up" },
  declined: { label: "Declined", tone: "down" },
  withdrawn: { label: "Withdrawn", tone: "default" },
  rejected: { label: "Not shared", tone: "down" },
  open: { label: "Open", tone: "up" },
  closed: { label: "Closed", tone: "default" },
  spam: { label: "Spam", tone: "down" },
  new: { label: "New", tone: "gold" },
  in_progress: { label: "In progress", tone: "info" },
  active: { label: "Active", tone: "up" },
  paused: { label: "Paused", tone: "default" },
  sold_out: { label: "Sold out", tone: "down" },
  draft: { label: "Draft", tone: "default" },
  approved: { label: "Approved", tone: "up" },
  suspended: { label: "Suspended", tone: "down" },
};

export function StatusPill({ status }: { status: string }) {
  const st = STATUS[status] ?? { label: status, tone: "default" as const };
  return <Tag tone={st.tone}>{st.label}</Tag>;
}

export function Notice({ tone = "ok", children }: { tone?: "ok" | "error" | "info"; children: ReactNode }) {
  const c = tone === "ok" ? colors.up : tone === "error" ? colors.down : colors.gold;
  return (
    <View style={[s.notice, { borderColor: c + "55", backgroundColor: c + "14" }]}>
      <Text style={{ color: c, lineHeight: 20 }}>{children}</Text>
    </View>
  );
}

export function KV({ k, v }: { k: string; v: ReactNode }) {
  if (v === null || v === undefined || v === "") return null;
  return (
    <View style={s.kv}>
      <Text style={{ color: colors.muted, flex: 1 }}>{k}</Text>
      {typeof v === "string" || typeof v === "number" ? <Text style={{ color: colors.ink, flex: 1.4, textAlign: "right" }}>{v}</Text> : v}
    </View>
  );
}

// ---------- States ----------

export function Loading() {
  return (
    <View style={s.center}>
      <ActivityIndicator color={colors.gold} size="large" />
    </View>
  );
}

/** Placeholder cards while a list loads, shaped like what's coming. */
export function SkeletonList({ count = 4, photo = true, header = true }: { count?: number; photo?: boolean; header?: boolean }) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, padding: 16, gap: 14 }}>
      {header && <Skeleton height={46} radius={radius.md} />}
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[s.card, { padding: 12, gap: 10 }]}>
          {photo && <Skeleton height={150} radius={12} />}
          <Skeleton width="70%" height={16} />
          <Skeleton width="45%" height={12} />
          <Skeleton width="35%" height={20} />
        </View>
      ))}
    </View>
  );
}

/** Placeholder for a detail page: big photo, then text. */
export function SkeletonDetail() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Skeleton height={320} radius={0} />
      <View style={{ padding: 20, gap: 12 }}>
        <Skeleton width="40%" height={12} />
        <Skeleton width="85%" height={26} />
        <Skeleton width="60%" height={14} />
        <View style={{ flexDirection: "row", gap: 10, marginTop: 8 }}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} height={64} radius={14} style={{ flex: 1 }} />
          ))}
        </View>
        <Skeleton height={90} radius={16} style={{ marginTop: 8 }} />
      </View>
    </View>
  );
}

/** Initials on a gold gradient, for companies. */
export function Avatar({ name, size = 48 }: { name: string; size?: number }) {
  const initials = name
    .split(/\s+/)
    .filter((w) => /[A-Za-z0-9]/.test(w[0] ?? ""))
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
  return (
    <LinearGradient
      colors={[colors.gold2, colors.gold, "#8a6a2c"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ width: size, height: size, borderRadius: size * 0.3, alignItems: "center", justifyContent: "center" }}
    >
      <Text style={{ color: colors.onGold, fontWeight: "800", fontSize: size * 0.38, letterSpacing: 0.5 }}>{initials}</Text>
    </LinearGradient>
  );
}

/** A small stat tile: icon, value, label. */
export function FactTile({ icon, value, label, style }: { icon: IconName; value: string; label: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[s.fact, style]}>
      <Ionicons name={icon} size={16} color={colors.gold} />
      <Text style={{ color: colors.ink, fontWeight: "700", fontSize: 15, marginTop: 6 }} numberOfLines={1}>
        {value}
      </Text>
      <Text style={[s.fine, { fontSize: 11.5 }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <View style={s.center}>
      <Ionicons name="cloud-offline-outline" size={40} color={colors.muted} />
      <P style={{ textAlign: "center", marginTop: 12 }}>{error instanceof Error ? error.message : "Something went wrong."}</P>
      {onRetry && <Button title="Try again" variant="ghost" onPress={onRetry} style={{ marginTop: 8 }} />}
    </View>
  );
}

export function Empty({ icon = "file-tray-outline", title, body, children }: { icon?: IconName; title: string; body?: string; children?: ReactNode }) {
  return (
    <View style={[s.card, { alignItems: "center", paddingVertical: 28 }]}>
      <Ionicons name={icon} size={32} color={colors.muted} />
      <Text style={[s.h3, { marginTop: 10, textAlign: "center" }]}>{title}</Text>
      {body && <P muted style={{ textAlign: "center", marginTop: 4 }}>{body}</P>}
      {children}
    </View>
  );
}

export const s = StyleSheet.create({
  card: { backgroundColor: colors.panel, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: 16 },
  h1: { color: colors.ink, fontSize: 28, fontWeight: "700", letterSpacing: -0.6, lineHeight: 34 },
  h2: { color: colors.ink, fontSize: 20, fontWeight: "700", letterSpacing: -0.3 },
  h3: { color: colors.ink, fontSize: 16, fontWeight: "700" },
  p: { color: colors.ink2, fontSize: 15, lineHeight: 22 },
  fine: { color: colors.muted, fontSize: 12.5, lineHeight: 18 },
  eyebrow: { color: colors.gold, fontSize: 12, fontWeight: "700", letterSpacing: 1.4, textTransform: "uppercase", marginBottom: 6 },
  label: { color: colors.ink2, fontSize: 13, fontWeight: "600", marginBottom: 6 },
  input: {
    backgroundColor: colors.bg2,
    borderWidth: 1,
    borderColor: colors.line2,
    borderRadius: radius.md,
    color: colors.ink,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === "ios" ? 13 : 10,
    fontSize: 16,
  },
  btn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 999, paddingVertical: 14, paddingHorizontal: 20, overflow: "hidden" },
  btnSm: { paddingVertical: 8, paddingHorizontal: 14 },
  btnGold: { backgroundColor: colors.gold },
  btnGhost: { borderWidth: 1, borderColor: colors.line2, backgroundColor: "rgba(255,255,255,0.04)" },
  chip: { flexDirection: "row", alignItems: "center", gap: 6, borderWidth: 1, borderColor: colors.line2, borderRadius: 999, paddingVertical: 7, paddingHorizontal: 12 },
  tag: { borderWidth: 1, borderRadius: 999, paddingVertical: 2, paddingHorizontal: 8, alignSelf: "flex-start" },
  notice: { borderWidth: 1, borderRadius: radius.md, padding: 12, marginBottom: 14 },
  kv: { flexDirection: "row", justifyContent: "space-between", gap: 12, paddingVertical: 9, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line2 },
  fact: { flex: 1, minWidth: 92, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, borderRadius: 14, padding: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: colors.bg, minHeight: 300 },
});
