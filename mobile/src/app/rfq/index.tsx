import { router, Stack } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, RefreshControl, ScrollView } from "react-native";
import { RfqCard } from "@/components/market";
import { Button, Chip, Empty, ErrorState, Loading, P } from "@/components/ui";
import { useApi } from "@/lib/query";
import { colors } from "@/lib/theme";
import type { PublicRfq } from "@/lib/types";

export default function RfqBoard() {
  const { data, error, isLoading, refresh, pulling } = useApi<{ rfqs: PublicRfq[]; categories: { slug: string; name: string; hue: string }[] }>("/api/m/rfqs");
  const [cat, setCat] = useState<string | null>(null);
  const list = useMemo(() => (data?.rfqs ?? []).filter((r) => !cat || r.category?.slug === cat), [data, cat]);
  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorState error={error} onRetry={refresh} />;
  const used = data.categories.filter((c) => data.rfqs.some((r) => r.category?.slug === c.slug));
  return (
    <>
      <Stack.Screen options={{ title: "Buying requests", headerRight: () => <Button title="Post" small icon="add" onPress={() => router.push("/rfq/new")} /> }} />
      <FlatList
        data={list}
        keyExtractor={(r) => r.ref}
        style={{ backgroundColor: colors.bg }}
        contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={pulling} onRefresh={refresh} tintColor={colors.gold} />}
        ListHeaderComponent={
          <>
            <P muted style={{ marginBottom: 12 }}>What overseas and domestic buyers are looking for right now. Suppliers can send a priced offer on any open request.</P>
            {used.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginBottom: 4 }}>
                <Chip label="All" active={!cat} onPress={() => setCat(null)} />
                {used.map((c) => (
                  <Chip key={c.slug} label={c.name} color={c.hue} active={cat === c.slug} onPress={() => setCat(cat === c.slug ? null : c.slug)} />
                ))}
              </ScrollView>
            )}
          </>
        }
        ListEmptyComponent={<Empty icon="document-text-outline" title="No open requests" body="Check back soon, or post your own." />}
        renderItem={({ item }) => <RfqCard rfq={item} />}
      />
    </>
  );
}
