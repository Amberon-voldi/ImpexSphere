import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, SectionList, Text, TextInput, View } from "react-native";
import { LevelBadge } from "@/components/market";
import { ErrorState, Ionicons, Loading, s } from "@/components/ui";
import { inr } from "@/lib/format";
import { useApi } from "@/lib/query";
import { colors, mono } from "@/lib/theme";
import type { Level } from "@/lib/types";

type Index = {
  listings: { slug: string; title: string; price: number; origin: string; category: string; hue: string; supplier: string }[];
  suppliers: { slug: string; name: string; city: string; state: string; level: Level }[];
  categories: { slug: string; name: string; hue: string; count: number }[];
};

type Hit =
  | { kind: "category"; key: string; c: Index["categories"][number] }
  | { kind: "listing"; key: string; l: Index["listings"][number] }
  | { kind: "supplier"; key: string; s: Index["suppliers"][number] };

/** Search everything at once, like the website's ⌘K palette. */
export default function SearchScreen() {
  const { data, error, isLoading, refresh } = useApi<Index>("/api/search");
  const [q, setQ] = useState("");

  const sections = useMemo(() => {
    if (!data) return [];
    const n = q.trim().toLowerCase();
    const has = (...f: string[]) => !n || f.some((x) => x.toLowerCase().includes(n));
    const cats: Hit[] = data.categories.filter((c) => c.count > 0 && has(c.name)).map((c) => ({ kind: "category", key: `c-${c.slug}`, c }));
    const lst: Hit[] = data.listings.filter((l) => has(l.title, l.origin, l.category, l.supplier)).slice(0, n ? 30 : 8).map((l) => ({ kind: "listing", key: `l-${l.slug}`, l }));
    const sup: Hit[] = data.suppliers.filter((x) => has(x.name, x.city, x.state)).slice(0, n ? 20 : 5).map((x) => ({ kind: "supplier", key: `s-${x.slug}`, s: x }));
    return [
      { title: "Categories", data: cats },
      { title: "Offers", data: lst },
      { title: "Suppliers", data: sup },
    ].filter((x) => x.data.length);
  }, [data, q]);

  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorState error={error} onRetry={refresh} />;

  const go = (h: Hit) => {
    router.back();
    if (h.kind === "category") router.push({ pathname: "/market", params: { category: h.c.slug } });
    if (h.kind === "listing") router.push(`/listing/${h.l.slug}`);
    if (h.kind === "supplier") router.push(`/supplier/${h.s.slug}`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={[s.input, { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 0, margin: 16, marginBottom: 6 }]}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput
          autoFocus
          value={q}
          onChangeText={setQ}
          placeholder="Commodity, origin, supplier…"
          placeholderTextColor={colors.muted}
          selectionColor={colors.gold}
          style={{ flex: 1, color: colors.ink, fontSize: 16, paddingVertical: 12 }}
          returnKeyType="search"
          autoCorrect={false}
        />
      </View>
      <SectionList
        sections={sections}
        keyExtractor={(h) => h.key}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40 }}
        stickySectionHeadersEnabled={false}
        ListEmptyComponent={<Text style={[s.fine, { textAlign: "center", marginTop: 40 }]}>Nothing matches “{q}”.</Text>}
        renderSectionHeader={({ section }) => <Text style={[s.eyebrow, { marginTop: 16 }]}>{section.title}</Text>}
        renderItem={({ item: h }) => (
          <Pressable onPress={() => go(h)} style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: colors.line, opacity: pressed ? 0.6 : 1 })}>
            {h.kind === "category" && (
              <>
                <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: h.c.hue }} />
                <Text style={[s.p, { flex: 1, color: colors.ink }]}>{h.c.name}</Text>
                <Text style={s.fine}>{h.c.count} offers</Text>
              </>
            )}
            {h.kind === "listing" && (
              <>
                <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: h.l.hue }} />
                <View style={{ flex: 1 }}>
                  <Text style={[s.p, { color: colors.ink }]} numberOfLines={1}>
                    {h.l.title}
                  </Text>
                  <Text style={s.fine} numberOfLines={1}>
                    {h.l.supplier} · {h.l.origin}
                  </Text>
                </View>
                <Text style={[{ color: colors.ink, fontWeight: "700" }, mono]}>{inr(h.l.price)}</Text>
              </>
            )}
            {h.kind === "supplier" && (
              <>
                <Ionicons name="business-outline" size={16} color={colors.muted} />
                <View style={{ flex: 1 }}>
                  <Text style={[s.p, { color: colors.ink }]}>{h.s.name}</Text>
                  <Text style={s.fine}>
                    {h.s.city}, {h.s.state}
                  </Text>
                </View>
                <LevelBadge level={h.s.level} />
              </>
            )}
          </Pressable>
        )}
      />
    </View>
  );
}
