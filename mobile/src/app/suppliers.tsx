import { router, Stack } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, RefreshControl, Text, TextInput, View } from "react-native";
import { LevelBadge } from "@/components/market";
import { Card, ErrorState, Ionicons, Loading, Row, s, Tag } from "@/components/ui";
import { useApi } from "@/lib/query";
import { colors } from "@/lib/theme";
import type { SupplierCard } from "@/lib/types";

export default function SuppliersScreen() {
  const { data, error, isLoading, refresh, pulling } = useApi<{ suppliers: SupplierCard[] }>("/api/m/suppliers");
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return (data?.suppliers ?? []).filter((x) => !n || [x.name, x.city, x.state, ...x.categories].some((f) => f.toLowerCase().includes(n)));
  }, [data, q]);
  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorState error={error} onRetry={refresh} />;
  return (
    <>
      <Stack.Screen options={{ title: "Suppliers" }} />
      <FlatList
        data={list}
        keyExtractor={(x) => x.slug}
        style={{ backgroundColor: colors.bg }}
        contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={pulling} onRefresh={refresh} tintColor={colors.gold} />}
        ListHeaderComponent={
          <View style={[s.input, { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 0, marginBottom: 4 }]}>
            <Ionicons name="search" size={18} color={colors.muted} />
            <TextInput value={q} onChangeText={setQ} placeholder="Search name, state, commodity" placeholderTextColor={colors.muted} style={{ flex: 1, color: colors.ink, fontSize: 16, paddingVertical: 12 }} />
          </View>
        }
        renderItem={({ item: x }) => (
          <Card onPress={() => router.push(`/supplier/${x.slug}`)}>
            <Row style={{ justifyContent: "space-between" }}>
              <Text style={[s.h3, { flex: 1 }]} numberOfLines={1}>
                {x.name}
              </Text>
              <LevelBadge level={x.level} />
            </Row>
            <Text style={s.fine}>
              {x.city}, {x.state}
              {x.sinceYear ? ` · since ${x.sinceYear}` : ""} · {x.listingCount} offer{x.listingCount === 1 ? "" : "s"}
            </Text>
            {x.about ? (
              <Text style={[s.p, { fontSize: 14, marginTop: 6 }]} numberOfLines={2}>
                {x.about}
              </Text>
            ) : null}
            <Row style={{ flexWrap: "wrap", marginTop: 8 }} gap={6}>
              {x.categories.slice(0, 4).map((c) => (
                <Tag key={c}>{c}</Tag>
              ))}
              {x.isSample && <Tag>Sample</Tag>}
            </Row>
          </Card>
        )}
      />
    </>
  );
}
