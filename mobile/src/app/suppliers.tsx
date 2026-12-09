import { Stack } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, RefreshControl, ScrollView, Text, TextInput, View } from "react-native";
import { SupplierCard } from "@/components/market";
import { FadeIn } from "@/components/motion";
import { Chip, Empty, ErrorState, Ionicons, s, SkeletonList } from "@/components/ui";
import { useApi } from "@/lib/query";
import { colors } from "@/lib/theme";
import type { Level, SupplierCard as Supplier } from "@/lib/types";

const LEVELS: { value: Level | null; label: string }[] = [
  { value: null, label: "All" },
  { value: "trusted", label: "Trusted partners" },
  { value: "verified", label: "Verified" },
  { value: "listed", label: "Listed" },
];

export default function SuppliersScreen() {
  const { data, error, isLoading, refresh, pulling } = useApi<{ suppliers: Supplier[] }>("/api/m/suppliers");
  const [q, setQ] = useState("");
  const [level, setLevel] = useState<Level | null>(null);
  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return (data?.suppliers ?? []).filter((x) => (!level || x.level === level) && (!n || [x.name, x.city, x.state, ...x.categories].some((f) => f.toLowerCase().includes(n))));
  }, [data, q, level]);
  if (isLoading) return <SkeletonList count={3} />;
  if (error || !data) return <ErrorState error={error} onRetry={refresh} />;
  return (
    <>
      <Stack.Screen options={{ title: "Suppliers" }} />
      <FlatList
        data={list}
        keyExtractor={(x) => x.slug}
        style={{ backgroundColor: colors.bg }}
        contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={<RefreshControl refreshing={pulling} onRefresh={refresh} tintColor={colors.gold} />}
        ListHeaderComponent={
          <View style={{ gap: 12, marginBottom: 2 }}>
            <Text style={[s.p, { color: colors.muted }]}>
              Growers, processors and traders from India&apos;s spice belts. <Text style={{ color: colors.gold }}>Trusted partners</Text> have a trading record with us; verified suppliers have passed document and facility checks.
            </Text>
            <View style={[s.input, { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 0, borderRadius: 999, backgroundColor: colors.panel }]}>
              <Ionicons name="search" size={18} color={colors.gold} />
              <TextInput
                value={q}
                onChangeText={setQ}
                placeholder="Search name, state, commodity"
                placeholderTextColor={colors.muted}
                selectionColor={colors.gold}
                style={{ flex: 1, color: colors.ink, fontSize: 16, paddingVertical: 12 }}
                clearButtonMode="while-editing"
              />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {LEVELS.map((o) => (
                <Chip key={o.label} label={o.label} active={level === o.value} onPress={() => setLevel(o.value)} />
              ))}
            </ScrollView>
          </View>
        }
        ListEmptyComponent={<Empty icon="business-outline" title="No suppliers match" body="Try another search or filter." />}
        renderItem={({ item, index }) => (
          <FadeIn index={index}>
            <SupplierCard x={item} />
          </FadeIn>
        )}
      />
    </>
  );
}
