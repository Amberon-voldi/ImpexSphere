import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Animated, FlatList, Platform, Share, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CommodityPhoto, Fact, LevelBadge, ListingCard, photoFor, PhotoCreditLine, SaveButton } from "@/components/market";
import { FadeIn, PressableScale } from "@/components/motion";
import { Avatar, Button, Card, ErrorState, FactTile, Field, H1, Ionicons, P, Row, s, SectionHeader, SkeletonDetail, Tag } from "@/components/ui";
import { webUrl } from "@/lib/api";
import { ago, inr, qty, USD_INR, usdMt } from "@/lib/format";
import { useApi } from "@/lib/query";
import { markViewed } from "@/lib/saved";
import { colors, mono } from "@/lib/theme";
import type { ListingDetail } from "@/lib/types";

const HERO = 360;

export default function ListingScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data, error, isLoading, refresh } = useApi<{ listing: ListingDetail }>(`/api/m/listings/${slug}`);
  const insets = useSafeAreaInsets();
  const [scrollY] = useState(() => new Animated.Value(0));
  const [mt, setMt] = useState("");
  const found = !!data;
  useEffect(() => {
    if (found && slug) markViewed(slug);
  }, [found, slug]);

  const headerFade = scrollY.interpolate({ inputRange: [HERO - 160, HERO - 80], outputRange: [0, 1], extrapolate: "clamp" });
  const header = (
    <Stack.Screen
      options={{
        title: "",
        headerTransparent: true,
        headerTitle: () => (
          <Animated.Text style={{ opacity: headerFade, color: colors.ink, fontWeight: "700", fontSize: 16, maxWidth: 220 }} numberOfLines={1}>
            {data?.listing.title ?? ""}
          </Animated.Text>
        ),
        headerBackground: () => (
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: headerFade }]}>
            {Platform.OS === "ios" ? <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} /> : <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg }]} />}
            <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: StyleSheet.hairlineWidth, backgroundColor: colors.line2 }} />
          </Animated.View>
        ),
        headerRight: data
          ? () => (
              <Row gap={10}>
                <SaveButton slug={data.listing.slug} size={18} />
                <PressableScale
                  onPress={() => Share.share({ message: `${data.listing.title} — ${inr(data.listing.price)}/kg on ImpexSphere\n${webUrl(`/marketplace/${data.listing.slug}`)}` })}
                  scaleTo={0.85}
                  accessibilityRole="button"
                  accessibilityLabel="Share"
                  style={{ backgroundColor: "rgba(5,10,23,0.6)", borderRadius: 999, padding: 8, borderWidth: StyleSheet.hairlineWidth, borderColor: "rgba(255,255,255,0.2)" }}
                >
                  <Ionicons name="share-outline" size={18} color={colors.ink} />
                </PressableScale>
              </Row>
            )
          : undefined,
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
        <Stack.Screen options={{ title: "Listing", headerTransparent: false }} />
        <ErrorState error={error} onRetry={refresh} />
      </>
    );

  const l = data.listing;
  const tonnes = Number(mt.replace(/,/g, "")) || 0;
  const value = tonnes * 1000 * l.price;
  const unavailable = l.status !== "active";
  const photo = photoFor(l.category.slug, l.slug);
  const quote = (mode: "quote" | "sample") => router.push({ pathname: "/quote", params: { listing: l.slug, title: l.title, mode } });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {header}
      <Animated.ScrollView
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hero: stretches when pulled down, drifts slower than the page when scrolled. */}
        <Animated.View
          style={{
            height: HERO,
            transform: [
              { translateY: scrollY.interpolate({ inputRange: [-HERO, 0, HERO], outputRange: [-HERO / 2, 0, HERO * 0.45], extrapolateRight: "clamp" }) },
              { scale: scrollY.interpolate({ inputRange: [-HERO, 0], outputRange: [2, 1], extrapolateRight: "clamp" }) },
            ],
          }}
        >
          <CommodityPhoto category={l.category.slug} seed={l.slug} height={HERO} radius={0} shade />
          <LinearGradient colors={["rgba(5,10,23,0.7)", "rgba(5,10,23,0)"]} style={{ position: "absolute", top: 0, left: 0, right: 0, height: 120 }} />
        </Animated.View>

        <View style={{ marginTop: -30, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: colors.bg, paddingHorizontal: 18, paddingTop: 20 }}>
          <FadeIn>
            <Row style={{ flexWrap: "wrap" }} gap={6}>
              <Tag tone="gold">{l.category.name}</Tag>
              {l.featured && <Tag tone="gold">Featured</Tag>}
              {l.labReport && <Tag tone="info">Lab report</Tag>}
              {l.isSample && <Tag>Sample data</Tag>}
              {unavailable && <Tag tone="down">{l.status === "sold_out" ? "Sold out" : "Paused"}</Tag>}
            </Row>
            <H1 style={{ marginTop: 12 }}>{l.title}</H1>
            <Row gap={6} style={{ marginTop: 6, flexWrap: "wrap" }}>
              <Ionicons name="location" size={14} color={colors.gold} />
              <Text style={{ color: colors.ink2, fontSize: 14 }}>
                {l.origin} · {l.form}
                {l.grade ? ` · ${l.grade}` : ""}
                {l.variety ? ` · ${l.variety}` : ""}
              </Text>
            </Row>
            <Text style={[s.fine, { marginTop: 4 }]}>
              Updated {ago(l.updatedAt)} · {l.views.toLocaleString("en-IN")} views
            </Text>
          </FadeIn>

          <FadeIn index={1}>
            <LinearGradient colors={[colors.gold + "55", colors.line, colors.line]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 20, padding: 1, marginTop: 18 }}>
              <View style={{ backgroundColor: colors.panel, borderRadius: 19, padding: 16 }}>
                <Text style={[s.eyebrow, { marginBottom: 2 }]}>Indicative price</Text>
                <Text style={[{ color: colors.ink, fontSize: 34, fontWeight: "800", letterSpacing: -0.8 }, mono]}>
                  {inr(l.price)}
                  <Text style={{ color: colors.muted, fontSize: 17, fontWeight: "500" }}>/kg</Text>
                </Text>
                <Text style={[s.fine, mono]}>
                  ≈ {usdMt(l.price)}/MT at ₹{USD_INR}/$
                </Text>
                <Row style={{ marginTop: 12, alignItems: "flex-start" }} gap={8}>
                  <Ionicons name="information-circle-outline" size={16} color={colors.muted} />
                  <Text style={[s.fine, { flex: 1 }]}>The supplier confirms the final price in their quotation.</Text>
                </Row>
              </View>
            </LinearGradient>
          </FadeIn>

          <FadeIn index={2}>
            <Row style={{ marginTop: 14 }} gap={10}>
              <FactTile icon="cube-outline" value={qty(l.moqKg)} label="Minimum order" />
              <FactTile icon="layers-outline" value={qty(l.stockKg)} label="In stock" />
              <FactTile icon="time-outline" value={`${l.leadTimeDays} days`} label="Dispatch" />
            </Row>
            {(l.incoterms.length > 0 || l.packing) && (
              <Row style={{ flexWrap: "wrap", marginTop: 12 }} gap={6}>
                {l.incoterms.map((t) => (
                  <Fact key={t} icon="boat-outline" text={t} />
                ))}
                {l.packing ? <Fact icon="archive-outline" text={l.packing} /> : null}
              </Row>
            )}
          </FadeIn>

          {l.summary ? (
            <FadeIn index={3}>
              <P style={{ marginTop: 20, fontSize: 15.5, lineHeight: 24 }}>{l.summary}</P>
            </FadeIn>
          ) : null}

          {l.specs.length > 0 && (
            <>
              <SectionHeader title="Specification" />
              <Card style={{ padding: 0, overflow: "hidden" }}>
                {l.specs.map(([k, v], i) => (
                  <Row key={k} style={{ justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 12, backgroundColor: i % 2 ? "transparent" : "rgba(255,255,255,0.025)" }}>
                    <Text style={{ color: colors.muted, flex: 1 }}>{k}</Text>
                    <Text style={[{ color: colors.ink, fontWeight: "600", flex: 1.2, textAlign: "right" }, mono]}>{v}</Text>
                  </Row>
                ))}
              </Card>
            </>
          )}

          {l.certifications.length > 0 && (
            <Row style={{ flexWrap: "wrap", marginTop: 14 }} gap={6}>
              {l.certifications.map((c) => (
                <View key={c} style={{ flexDirection: "row", alignItems: "center", gap: 5, borderRadius: 999, borderWidth: 1, borderColor: colors.up + "55", backgroundColor: colors.up + "12", paddingHorizontal: 10, paddingVertical: 5 }}>
                  <Ionicons name="ribbon-outline" size={12} color={colors.up} />
                  <Text style={{ color: colors.up, fontSize: 12, fontWeight: "600" }}>{c}</Text>
                </View>
              ))}
            </Row>
          )}

          <SectionHeader title="Estimate your order" />
          <Card>
            <Field label="Quantity (MT)" value={mt} onChangeText={setMt} keyboardType="decimal-pad" placeholder={`Minimum ${qty(l.moqKg)}`} />
            <Row style={{ justifyContent: "space-between", alignItems: "flex-end" }}>
              <Text style={s.fine}>At the indicative price</Text>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={[{ color: colors.gold, fontWeight: "800", fontSize: 20 }, mono]}>{inr(Math.round(value))}</Text>
                <Text style={[s.fine, mono]}>≈ ${Math.round(value / USD_INR).toLocaleString("en-US")}</Text>
              </View>
            </Row>
            {tonnes > 0 && tonnes * 1000 < l.moqKg && <Text style={[s.fine, { color: colors.down, marginTop: 6 }]}>Below the minimum order of {qty(l.moqKg)}.</Text>}
          </Card>

          <SectionHeader title="Supplier" />
          <Card onPress={() => router.push(`/supplier/${l.supplier.slug}`)}>
            <Row gap={12}>
              <Avatar name={l.supplier.name} size={50} />
              <View style={{ flex: 1 }}>
                <Text style={s.h3} numberOfLines={1}>
                  {l.supplier.name}
                </Text>
                <Text style={s.fine}>
                  {l.supplier.city}, {l.supplier.state}
                  {l.supplierFull.sinceYear ? ` · since ${l.supplierFull.sinceYear}` : ""}
                </Text>
                <View style={{ marginTop: 4 }}>
                  <LevelBadge level={l.supplier.level} />
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.muted} />
            </Row>
            <Row style={{ marginTop: 14, flexWrap: "wrap" }} gap={8}>
              {l.supplier.rating !== null && <Fact icon="star" text={l.supplier.rating.toFixed(1)} />}
              {l.supplierFull.responseHours !== null && <Fact icon="chatbubble-ellipses-outline" text={`~${l.supplierFull.responseHours}h reply`} />}
              <Fact icon="swap-horizontal-outline" text={`${l.supplierFull.completedTrades} trades`} />
            </Row>
          </Card>

          <View style={{ flexDirection: "row", gap: 12, marginTop: 14, padding: 14, borderRadius: 16, backgroundColor: colors.gold + "10", borderWidth: 1, borderColor: colors.gold + "33" }}>
            <Ionicons name="shield-checkmark" size={22} color={colors.gold} />
            <Text style={[s.p, { flex: 1, fontSize: 13.5, lineHeight: 20 }]}>
              Your details go to the ImpexSphere trade desk, not the supplier. We handle quality checks, paperwork and shipping.
            </Text>
          </View>

          {photo && <PhotoCreditLine credit={photo.credit} style={{ marginTop: 14 }} />}

          {l.related.length > 0 && (
            <>
              <SectionHeader title={`More ${l.category.name}`} />
              <FlatList
                horizontal
                data={l.related}
                keyExtractor={(r) => r.id}
                showsHorizontalScrollIndicator={false}
                style={{ marginHorizontal: -18 }}
                contentContainerStyle={{ gap: 12, paddingHorizontal: 18 }}
                renderItem={({ item }) => <ListingCard item={item} compact />}
              />
            </>
          )}
        </View>
      </Animated.ScrollView>

      {/* Sticky action bar */}
      <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line2, overflow: "hidden" }}>
        {Platform.OS === "ios" ? <BlurView intensity={70} tint="dark" style={StyleSheet.absoluteFill} /> : <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg + "f2" }]} />}
        <Row style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12 + insets.bottom }} gap={10}>
          <View style={{ flex: 1 }}>
            <Text style={[{ color: colors.ink, fontSize: 19, fontWeight: "800" }, mono]}>
              {inr(l.price)}
              <Text style={{ color: colors.muted, fontSize: 13, fontWeight: "500" }}>/kg</Text>
            </Text>
            <Text style={[s.fine, { fontSize: 11 }]}>Indicative · firm on quote</Text>
          </View>
          <Button title="Sample" variant="ghost" icon="flask-outline" small disabled={unavailable} onPress={() => quote("sample")} />
          <Button title="Get a quote" icon="pricetag" disabled={unavailable} onPress={() => quote("quote")} style={{ paddingHorizontal: 18 }} />
        </Row>
      </View>
    </View>
  );
}
