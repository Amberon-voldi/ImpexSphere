import { router } from "expo-router";
import { FlatList, Pressable, Text, View } from "react-native";
import { CommodityPhoto, ListingCard, RfqCard } from "@/components/market";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import { Button, Card, ErrorState, Eyebrow, Ionicons, Loading, P, Row, s, Screen, SectionHeader } from "@/components/ui";
import { inr } from "@/lib/format";
import { useApi } from "@/lib/query";
import { colors, mono } from "@/lib/theme";
import type { CardListing, Category, PublicRfq } from "@/lib/types";

type Home = {
  stats: { listings: number; suppliers: number; rfqs: number; stock: number; states: number };
  categories: Category[];
  listings: CardListing[];
  rfqs: PublicRfq[];
};

export default function HomeScreen() {
  const { data, error, isLoading, refresh, pulling } = useApi<Home>("/api/m/home");
  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorState error={error} onRetry={refresh} />;

  const stats = [
    { label: "Live offers", value: data.stats.listings.toLocaleString("en-IN") },
    { label: "Suppliers", value: data.stats.suppliers.toLocaleString("en-IN") },
    { label: "MT in stock", value: Math.round(data.stats.stock).toLocaleString("en-IN") },
    { label: "Buying requests", value: data.stats.rfqs.toLocaleString("en-IN") },
  ];

  return (
    <Screen onRefresh={refresh} refreshing={pulling}>
      <Pressable onPress={() => router.push("/search")} style={[s.input, { flexDirection: "row", alignItems: "center", gap: 10 }]}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <Text style={{ color: colors.muted, fontSize: 16 }}>Search turmeric, cumin, cashew…</Text>
      </Pressable>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 16 }}>
        {stats.map((st) => (
          <Card key={st.label} style={{ flexBasis: "47%", flexGrow: 1, padding: 14 }}>
            <Text style={[{ color: colors.gold, fontSize: 22, fontWeight: "700" }, mono]}>{st.value}</Text>
            <Text style={s.fine}>{st.label}</Text>
          </Card>
        ))}
      </View>

      <SectionHeader title="Categories" action="All" onAction={() => router.push("/market")} />
      <FlatList
        horizontal
        data={data.categories.filter((c) => c.count > 0)}
        keyExtractor={(c) => c.slug}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10 }}
        renderItem={({ item: c }) => (
          <Card onPress={() => router.push({ pathname: "/market", params: { category: c.slug } })} style={{ width: 150, padding: 10 }}>
            <View style={{ marginBottom: 8 }}>
              <CommodityPhoto category={c.slug} height={90} radius={10} />
            </View>
            <Text style={s.h3} numberOfLines={1}>
              {c.name}
            </Text>
            <Text style={s.fine}>
              {c.count} offer{c.count === 1 ? "" : "s"}
              {c.minPrice ? ` · from ${inr(c.minPrice)}` : ""}
            </Text>
          </Card>
        )}
      />

      <SectionHeader title="Trending offers" action="All" onAction={() => router.push("/market")} />
      <FlatList
        horizontal
        data={data.listings}
        keyExtractor={(l) => l.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 12 }}
        renderItem={({ item }) => <ListingCard item={item} compact />}
      />

      <RecentlyViewed />

      <SectionHeader title="Open buying requests" action="All" onAction={() => router.push("/rfq")} />
      <View style={{ gap: 10 }}>
        {data.rfqs.slice(0, 4).map((r) => (
          <RfqCard key={r.ref} rfq={r} />
        ))}
      </View>

      <Card style={{ marginTop: 24, borderColor: colors.gold + "55" }}>
        <Eyebrow>Buying?</Eyebrow>
        <Text style={s.h2}>Tell us what you need</Text>
        <P muted style={{ marginTop: 6 }}>
          Post a buying request and verified suppliers send priced offers. Our trade desk checks every offer before you see it.
        </P>
        <Row style={{ marginTop: 14, flexWrap: "wrap" }}>
          <Button title="Post a request" icon="add" onPress={() => router.push("/rfq/new")} />
          <Button title="Suppliers" variant="ghost" onPress={() => router.push("/suppliers")} />
        </Row>
      </Card>

      <Card style={{ marginTop: 12 }}>
        <Eyebrow>Selling?</Eyebrow>
        <Text style={s.h2}>Reach overseas buyers</Text>
        <P muted style={{ marginTop: 6 }}>
          List your spices and dry fruits with live prices and stock. No export licence? We buy from you and export as seller of record.
        </P>
        <Row style={{ marginTop: 14, flexWrap: "wrap" }}>
          <Button title="Sell on ImpexSphere" icon="storefront-outline" variant="ghost" onPress={() => router.push("/sell")} />
        </Row>
      </Card>

      <Row style={{ marginTop: 20, justifyContent: "center", gap: 22 }}>
        <Pressable onPress={() => router.push("/about")} hitSlop={8}>
          <Text style={{ color: colors.ink2 }}>About us</Text>
        </Pressable>
        <Pressable onPress={() => router.push("/contact")} hitSlop={8}>
          <Text style={{ color: colors.ink2 }}>Contact</Text>
        </Pressable>
        <Pressable onPress={() => router.push("/suppliers")} hitSlop={8}>
          <Text style={{ color: colors.ink2 }}>Suppliers</Text>
        </Pressable>
      </Row>
    </Screen>
  );
}
