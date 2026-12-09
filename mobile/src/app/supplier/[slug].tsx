import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Animated, Platform, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CommodityPhoto, LevelBadge, ListingCard } from "@/components/market";
import { FadeIn } from "@/components/motion";
import { Avatar, ErrorState, FactTile, H1, Ionicons, P, Row, s, SectionHeader, SkeletonDetail, Tag } from "@/components/ui";
import { PHOTOS } from "@/lib/photos";
import { useApi } from "@/lib/query";
import { colors } from "@/lib/theme";
import type { CardListing, Level } from "@/lib/types";

type Data = {
  supplier: {
    slug: string;
    name: string;
    city: string;
    state: string;
    about: string;
    level: Level;
    sinceYear: number | null;
    rating: number | null;
    responseHours: number | null;
    completedTrades: number;
    capabilities: string[];
    certifications: string[];
    isSample: boolean;
  };
  listings: CardListing[];
};

const COVER = 230;

// Same wording as the website's supplier directory.
const LEVEL_NOTE: Record<Level, string> = {
  listed: "Listed on the marketplace. Document and facility checks are not complete yet.",
  verified: "Has passed document and facility checks.",
  trusted: "Has a trading record with ImpexSphere.",
};

export default function SupplierScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data, error, isLoading, refresh } = useApi<Data>(`/api/m/suppliers/${slug}`);
  const insets = useSafeAreaInsets();
  const [scrollY] = useState(() => new Animated.Value(0));
  const headerFade = scrollY.interpolate({ inputRange: [COVER - 120, COVER - 60], outputRange: [0, 1], extrapolate: "clamp" });

  const header = (
    <Stack.Screen
      options={{
        title: "",
        headerTransparent: true,
        headerTitle: () => (
          <Animated.Text style={{ opacity: headerFade, color: colors.ink, fontWeight: "700", fontSize: 16, maxWidth: 240 }} numberOfLines={1}>
            {data?.supplier.name ?? ""}
          </Animated.Text>
        ),
        headerBackground: () => (
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: headerFade }]}>
            {Platform.OS === "ios" ? <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} /> : <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg }]} />}
          </Animated.View>
        ),
      }}
    />
  );

  if (isLoading)
    return (
      <>
        {header}
        <SkeletonDetail />
      </>
    );
  if (error || !data)
    return (
      <>
        <Stack.Screen options={{ title: "Supplier", headerTransparent: false }} />
        <ErrorState error={error} onRetry={refresh} />
      </>
    );

  const x = data.supplier;
  const cats = [...new Set(data.listings.map((l) => l.category.slug))].filter((c) => PHOTOS[c]).slice(0, 3);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {header}
      <Animated.ScrollView
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 40 + insets.bottom }}
      >
        <Animated.View
          style={{
            height: COVER,
            flexDirection: "row",
            backgroundColor: colors.panel2,
            transform: [
              { translateY: scrollY.interpolate({ inputRange: [-COVER, 0, COVER], outputRange: [-COVER / 2, 0, COVER * 0.4], extrapolateRight: "clamp" }) },
              { scale: scrollY.interpolate({ inputRange: [-COVER, 0], outputRange: [2, 1], extrapolateRight: "clamp" }) },
            ],
          }}
        >
          {cats.map((c) => (
            <CommodityPhoto key={c} category={c} seed={x.slug} height={COVER} radius={0} style={{ flex: 1 }} />
          ))}
          <LinearGradient colors={["rgba(5,10,23,0.65)", "rgba(5,10,23,0.15)", colors.bg]} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFill} />
        </Animated.View>

        <View style={{ paddingHorizontal: 18, marginTop: -46 }}>
          <FadeIn>
            <View style={{ alignSelf: "flex-start", borderRadius: 24, borderWidth: 4, borderColor: colors.bg }}>
              <Avatar name={x.name} size={78} />
            </View>
            <H1 style={{ marginTop: 12 }}>{x.name}</H1>
            <Row gap={5} style={{ marginTop: 4 }}>
              <Ionicons name="location" size={14} color={colors.gold} />
              <Text style={{ color: colors.ink2, fontSize: 14 }}>
                {x.city}, {x.state}
              </Text>
              {x.isSample && <Tag>Sample data</Tag>}
            </Row>
          </FadeIn>

          <FadeIn index={1}>
            <View style={{ marginTop: 16, padding: 14, borderRadius: 16, backgroundColor: x.level === "listed" ? colors.panel : colors.gold + "12", borderWidth: 1, borderColor: x.level === "listed" ? colors.line : colors.gold + "40" }}>
              <LevelBadge level={x.level} />
              <Text style={[s.fine, { marginTop: 6, color: colors.ink2 }]}>{LEVEL_NOTE[x.level]}</Text>
            </View>
          </FadeIn>

          <FadeIn index={2}>
            <Row style={{ marginTop: 12, flexWrap: "wrap" }} gap={10}>
              <FactTile icon="pricetags-outline" value={String(data.listings.length)} label="Live offers" />
              <FactTile icon="calendar-outline" value={x.sinceYear ? String(x.sinceYear) : "—"} label="Operating since" />
              <FactTile icon="swap-horizontal-outline" value={String(x.completedTrades)} label="Trades" />
            </Row>
            {(x.rating !== null || x.responseHours !== null) && (
              <Row style={{ marginTop: 10 }} gap={10}>
                {x.rating !== null && <FactTile icon="star" value={x.rating.toFixed(1)} label="Rating" />}
                {x.responseHours !== null && <FactTile icon="chatbubble-ellipses-outline" value={`~${x.responseHours}h`} label="Typical reply" />}
              </Row>
            )}
          </FadeIn>

          {x.about ? (
            <FadeIn index={3}>
              <SectionHeader title="About" />
              <P style={{ fontSize: 15.5, lineHeight: 24 }}>{x.about}</P>
            </FadeIn>
          ) : null}

          {(x.capabilities.length > 0 || x.certifications.length > 0) && (
            <>
              <SectionHeader title="Capabilities & certifications" />
              <Row style={{ flexWrap: "wrap" }} gap={6}>
                {x.certifications.map((c) => (
                  <View key={c} style={{ flexDirection: "row", alignItems: "center", gap: 5, borderRadius: 999, borderWidth: 1, borderColor: colors.up + "55", backgroundColor: colors.up + "12", paddingHorizontal: 10, paddingVertical: 5 }}>
                    <Ionicons name="ribbon-outline" size={12} color={colors.up} />
                    <Text style={{ color: colors.up, fontSize: 12, fontWeight: "600" }}>{c}</Text>
                  </View>
                ))}
                {x.capabilities.map((c) => (
                  <View key={c} style={{ flexDirection: "row", alignItems: "center", gap: 5, borderRadius: 999, backgroundColor: colors.panel2, paddingHorizontal: 10, paddingVertical: 5 }}>
                    <Ionicons name="construct-outline" size={12} color={colors.gold} />
                    <Text style={{ color: colors.ink2, fontSize: 12 }}>{c}</Text>
                  </View>
                ))}
              </Row>
            </>
          )}

          <SectionHeader title={`Live offers (${data.listings.length})`} />
          <View style={{ gap: 12 }}>
            {data.listings.map((l, i) => (
              <FadeIn key={l.id} index={i}>
                <ListingCard item={l} />
              </FadeIn>
            ))}
          </View>
          <Text style={[s.fine, { textAlign: "center", marginTop: 20 }]}>Enquiries go through the ImpexSphere trade desk.</Text>
        </View>
      </Animated.ScrollView>
    </View>
  );
}
