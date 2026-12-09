import { LinearGradient } from "expo-linear-gradient";
import { router, Stack } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, RefreshControl, ScrollView, Text, View } from "react-native";
import { RfqCard } from "@/components/market";
import { FadeIn } from "@/components/motion";
import { Button, Chip, Empty, ErrorState, Ionicons, Row, s, SkeletonList } from "@/components/ui";
import { useApi } from "@/lib/query";
import { colors, mono } from "@/lib/theme";
import type { PublicRfq } from "@/lib/types";

export default function RfqBoard() {
  const { data, error, isLoading, refresh, pulling } = useApi<{ rfqs: PublicRfq[]; categories: { slug: string; name: string; hue: string }[] }>("/api/m/rfqs");
  const [cat, setCat] = useState<string | null>(null);
  const list = useMemo(() => (data?.rfqs ?? []).filter((r) => !cat || r.category?.slug === cat), [data, cat]);
  if (isLoading) return <SkeletonList count={4} photo={false} />;
  if (error || !data) return <ErrorState error={error} onRetry={refresh} />;
  const used = data.categories.filter((c) => data.rfqs.some((r) => r.category?.slug === c.slug));
  return (
    <>
      <Stack.Screen options={{ title: "Buying requests" }} />
      <FlatList
        data={list}
        keyExtractor={(r) => r.ref}
        style={{ backgroundColor: colors.bg }}
        contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={pulling} onRefresh={refresh} tintColor={colors.gold} />}
        ListHeaderComponent={
          <View style={{ gap: 12, marginBottom: 4 }}>
            <FadeIn>
              <LinearGradient colors={[colors.gold + "30", colors.panel]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 22, padding: 18, borderWidth: 1, borderColor: colors.gold + "33" }}>
                <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                  <View style={{ flex: 1 }}>
                    <Text style={[{ color: colors.gold, fontSize: 34, fontWeight: "800" }, mono]}>{data.rfqs.length}</Text>
                    <Text style={[s.h3, { marginTop: 2 }]}>open buying requests</Text>
                  </View>
                  <Ionicons name="globe-outline" size={30} color={colors.gold} />
                </Row>
                <Text style={[s.p, { fontSize: 14, marginTop: 8 }]}>Importers and processors looking for supply now. Suppliers can answer any of them with a quotation.</Text>
                <Button title="Post your own request" icon="add" small style={{ alignSelf: "flex-start", marginTop: 14, paddingHorizontal: 16 }} onPress={() => router.push("/rfq/new")} />
              </LinearGradient>
            </FadeIn>
            {used.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                <Chip label="All" active={!cat} onPress={() => setCat(null)} />
                {used.map((c) => (
                  <Chip key={c.slug} label={c.name} color={c.hue} active={cat === c.slug} onPress={() => setCat(cat === c.slug ? null : c.slug)} />
                ))}
              </ScrollView>
            )}
          </View>
        }
        ListEmptyComponent={<Empty icon="document-text-outline" title="No open requests" body="Check back soon, or post your own." />}
        renderItem={({ item, index }) => (
          <FadeIn index={index}>
            <RfqCard rfq={item} />
          </FadeIn>
        )}
      />
    </>
  );
}
