import { router } from "expo-router";
import { useState } from "react";
import { Animated, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { CategoryTile, CommodityPhoto, HeroSlide, ListingCard, RfqCard } from "@/components/market";
import { FadeIn, PressableScale, Skeleton } from "@/components/motion";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import { Button, ErrorState, Ionicons, Row, s, SectionHeader } from "@/components/ui";
import { useApi } from "@/lib/query";
import { colors, mono } from "@/lib/theme";
import type { CardListing, Category, PublicRfq } from "@/lib/types";

type Home = {
  stats: { listings: number; suppliers: number; rfqs: number; stock: number; states: number };
  categories: Category[];
  listings: CardListing[];
  rfqs: PublicRfq[];
};

const PAD = 16;

export default function HomeScreen() {
  const { data, error, isLoading, refresh, pulling } = useApi<Home>("/api/m/home");
  const { width } = useWindowDimensions();
  const [scrollX] = useState(() => new Animated.Value(0));
  if (isLoading) return <HomeSkeleton />;
  if (error || !data) return <ErrorState error={error} onRetry={refresh} />;

  const slideW = width - PAD * 2;
  const featured = [...data.listings].sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 5);
  const cats = data.categories.filter((c) => c.count > 0);
  const stats = [
    { label: "Live offers", value: data.stats.listings },
    { label: "Suppliers", value: data.stats.suppliers },
    { label: "MT in stock", value: Math.round(data.stats.stock) },
    { label: "Requests", value: data.stats.rfqs },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingBottom: 48 }}
      refreshControl={<RefreshControl refreshing={pulling} onRefresh={refresh} tintColor={colors.gold} colors={[colors.gold]} />}
    >
      <FadeIn style={{ paddingHorizontal: PAD, paddingTop: 6 }}>
        <PressableScale onPress={() => router.push("/search")} scaleTo={0.98} accessibilityRole="search" accessibilityLabel="Search commodities and suppliers">
          <View style={[s.input, { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 999, paddingVertical: 14, backgroundColor: colors.panel }]}>
            <Ionicons name="search" size={18} color={colors.gold} />
            <Text style={{ color: colors.muted, fontSize: 15.5, flex: 1 }}>Turmeric, cumin, cashew, suppliers…</Text>
            <Ionicons name="options-outline" size={18} color={colors.muted} />
          </View>
        </PressableScale>
      </FadeIn>

      {/* Featured carousel */}
      {featured.length > 0 && (
        <FadeIn index={1} style={{ marginTop: 16 }}>
          <Animated.FlatList
            horizontal
            data={featured}
            keyExtractor={(l) => l.id}
            showsHorizontalScrollIndicator={false}
            snapToInterval={slideW + 12}
            decelerationRate="fast"
            contentContainerStyle={{ paddingHorizontal: PAD, gap: 12 }}
            onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: true })}
            scrollEventThrottle={16}
            renderItem={({ item }) => <HeroSlide item={item} width={slideW} />}
          />
          <Row style={{ justifyContent: "center", marginTop: 10 }} gap={6}>
            {featured.map((l, i) => {
              const r = [(i - 1) * (slideW + 12), i * (slideW + 12), (i + 1) * (slideW + 12)];
              return (
                <Animated.View
                  key={l.id}
                  style={{
                    width: 18,
                    height: 5,
                    borderRadius: 3,
                    backgroundColor: colors.gold,
                    opacity: scrollX.interpolate({ inputRange: r, outputRange: [0.25, 1, 0.25], extrapolate: "clamp" }),
                    transform: [{ scaleX: scrollX.interpolate({ inputRange: r, outputRange: [0.35, 1, 0.35], extrapolate: "clamp" }) }],
                  }}
                />
              );
            })}
          </Row>
        </FadeIn>
      )}

      {/* Stats strip */}
      <FadeIn index={2} style={{ paddingHorizontal: PAD, marginTop: 18 }}>
        <View style={[s.card, { flexDirection: "row", paddingVertical: 14, paddingHorizontal: 6 }]}>
          {stats.map((st, i) => (
            <View key={st.label} style={{ flex: 1, alignItems: "center", borderLeftWidth: i ? 1 : 0, borderLeftColor: colors.line }}>
              <Text style={[{ color: colors.gold, fontSize: 18, fontWeight: "800" }, mono]}>{st.value.toLocaleString("en-IN")}</Text>
              <Text style={[s.fine, { fontSize: 11 }]}>{st.label}</Text>
            </View>
          ))}
        </View>
      </FadeIn>

      <View style={{ paddingHorizontal: PAD }}>
        <SectionHeader title="Shop by commodity" action="All" onAction={() => router.push("/market")} />
      </View>
      <FlatList
        horizontal
        data={cats}
        keyExtractor={(c) => c.slug}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10, paddingHorizontal: PAD }}
        renderItem={({ item: c, index }) => (
          <FadeIn index={index} from={10}>
            <CategoryTile slug={c.slug} name={c.name} count={c.count} />
          </FadeIn>
        )}
      />

      <View style={{ paddingHorizontal: PAD }}>
        <SectionHeader title="Trending offers" action="Market" onAction={() => router.push("/market")} />
      </View>
      <FlatList
        horizontal
        data={data.listings}
        keyExtractor={(l) => l.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 12, paddingHorizontal: PAD }}
        renderItem={({ item }) => <ListingCard item={item} compact />}
      />

      <View style={{ paddingHorizontal: PAD }}>
        <RecentlyViewed />

        <SectionHeader title="Buyers are looking for" action="All" onAction={() => router.push("/rfq")} />
        <View style={{ gap: 10 }}>
          {data.rfqs.slice(0, 4).map((r, i) => (
            <FadeIn key={r.ref} index={i}>
              <RfqCard rfq={r} />
            </FadeIn>
          ))}
        </View>

        <PromoPanel
          category={featured[1]?.category.slug ?? cats[0]?.slug ?? "turmeric"}
          eyebrow="Buying?"
          title="Tell us what you need"
          body="Post a buying request. Verified suppliers send quotations, and our trade desk checks each one first."
          cta="Post a request"
          icon="add"
          onPress={() => router.push("/rfq/new")}
        />
        <PromoPanel
          category={cats[2]?.slug ?? "cardamom"}
          eyebrow="Selling?"
          title="Reach overseas buyers"
          body="List your spices and dry fruits. No export licence? We buy from you and export as seller of record."
          cta="Sell on ImpexSphere"
          icon="storefront-outline"
          ghost
          onPress={() => router.push("/sell")}
        />

        <Row style={{ marginTop: 24, justifyContent: "center", gap: 22 }}>
          {[
            ["About us", "/about"],
            ["Suppliers", "/suppliers"],
            ["Contact", "/contact"],
          ].map(([label, to]) => (
            <Pressable key={to} onPress={() => router.push(to as "/about")} hitSlop={8}>
              <Text style={{ color: colors.ink2 }}>{label}</Text>
            </Pressable>
          ))}
        </Row>
      </View>
    </ScrollView>
  );
}

/** A call-to-action over a commodity photo. */
function PromoPanel({ category, eyebrow, title, body, cta, icon, ghost, onPress }: { category: string; eyebrow: string; title: string; body: string; cta: string; icon: "add" | "storefront-outline"; ghost?: boolean; onPress: () => void }) {
  return (
    <FadeIn style={{ marginTop: 16 }}>
      <CommodityPhoto category={category} seed={eyebrow} height={232} radius={22}>
        <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(5,10,23,0.72)" }]} />
        <View style={{ position: "absolute", left: 18, right: 18, bottom: 18 }}>
          <Text style={s.eyebrow}>{eyebrow}</Text>
          <Text style={[s.h2, { fontSize: 22 }]}>{title}</Text>
          <Text style={[s.p, { marginTop: 6, fontSize: 14 }]}>{body}</Text>
          <Button title={cta} icon={icon} variant={ghost ? "ghost" : "gold"} small style={{ alignSelf: "flex-start", marginTop: 14, paddingHorizontal: 16 }} onPress={onPress} />
        </View>
      </CommodityPhoto>
    </FadeIn>
  );
}

function HomeSkeleton() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, padding: PAD, gap: 16 }}>
      <Skeleton height={50} radius={999} />
      <Skeleton height={236} radius={22} />
      <Skeleton height={64} radius={18} />
      <Row gap={10}>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} width={132} height={150} radius={18} />
        ))}
      </Row>
    </View>
  );
}
