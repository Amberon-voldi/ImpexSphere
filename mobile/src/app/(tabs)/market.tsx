import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, RefreshControl, ScrollView, Text, TextInput, View } from "react-native";
import { ListingCard } from "@/components/market";
import { Chip, Empty, ErrorState, Ionicons, Loading, Row, s } from "@/components/ui";
import { useApi } from "@/lib/query";
import { colors } from "@/lib/theme";
import type { CardListing, Category } from "@/lib/types";

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price ↑" },
  { value: "price-desc", label: "Price ↓" },
  { value: "newest", label: "Recently updated" },
  { value: "stock", label: "Most stock" },
] as const;
type Sort = (typeof SORTS)[number]["value"];

export default function MarketScreen() {
  const params = useLocalSearchParams<{ category?: string }>();
  const { data, error, isLoading, refresh, pulling } = useApi<{ listings: CardListing[]; categories: Category[] }>("/api/m/listings");
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<string | null>(params.category ?? null);
  const [sort, setSort] = useState<Sort>("featured");
  const [lab, setLab] = useState(false);
  const [verified, setVerified] = useState(false);

  // A category passed in (from Home or search) selects it, also when the tab is already open.
  const [seen, setSeen] = useState(params.category);
  if (params.category !== seen) {
    setSeen(params.category);
    if (params.category) setCategory(params.category);
  }

  const results = useMemo(() => {
    if (!data) return [];
    const needle = q.trim().toLowerCase();
    const list = data.listings.filter(
      (l) =>
        (!category || l.category.slug === category) &&
        (!lab || l.labReport) &&
        (!verified || l.supplier.level !== "listed") &&
        (!needle ||
          [l.title, l.form, l.origin, l.grade, l.category.name, l.supplier.name, l.supplier.state].some((f) => f?.toLowerCase().includes(needle))),
    );
    const sorted = [...list];
    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    if (sort === "newest") sorted.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    if (sort === "stock") sorted.sort((a, b) => b.stockKg - a.stockKg);
    return sorted;
  }, [data, q, category, sort, lab, verified]);

  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorState error={error} onRetry={refresh} />;

  const header = (
    <View style={{ gap: 12, marginBottom: 4 }}>
      <View style={[s.input, { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 0 }]}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search commodity, origin, supplier"
          placeholderTextColor={colors.muted}
          selectionColor={colors.gold}
          style={{ flex: 1, color: colors.ink, fontSize: 16, paddingVertical: 12 }}
          returnKeyType="search"
          clearButtonMode="while-editing"
          autoCorrect={false}
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        <Chip label="All" active={!category} onPress={() => setCategory(null)} />
        {data.categories
          .filter((c) => c.count > 0)
          .map((c) => (
            <Chip key={c.slug} label={c.name} color={c.hue} active={category === c.slug} onPress={() => setCategory(category === c.slug ? null : c.slug)} />
          ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        <Chip label="Lab report" active={lab} onPress={() => setLab(!lab)} />
        <Chip label="Verified suppliers" active={verified} onPress={() => setVerified(!verified)} />
        {SORTS.map((o) => (
          <Chip key={o.value} label={o.label} active={sort === o.value} onPress={() => setSort(o.value)} />
        ))}
      </ScrollView>
      <Row>
        <Text style={s.fine}>
          {results.length} offer{results.length === 1 ? "" : "s"}
        </Text>
      </Row>
    </View>
  );

  return (
    <FlatList
      data={results}
      keyExtractor={(l) => l.id}
      renderItem={({ item }) => <ListingCard item={item} />}
      ListHeaderComponent={header}
      ListEmptyComponent={<Empty icon="search" title="No offers match" body="Try another search or clear the filters." />}
      contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}
      style={{ backgroundColor: colors.bg }}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      refreshControl={<RefreshControl refreshing={pulling} onRefresh={refresh} tintColor={colors.gold} />}
    />
  );
}
