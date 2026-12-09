import { BlurView } from "expo-blur";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import { memo, type ReactNode } from "react";
import { Platform, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { ago, inr, levelLabel, money, qty, shortDate, usdMt } from "@/lib/format";
import { PHOTOS, type PhotoCredit } from "@/lib/photos";
import { toggleShortlist, useSaved } from "@/lib/saved";
import { colors, mono } from "@/lib/theme";
import type { CardListing, Level, OfferView, PublicRfq, SupplierCard as SupplierCardData } from "@/lib/types";
import { haptic, PressableScale } from "./motion";
import { Avatar, Card, Ionicons, P, Row, s, StatusPill, Tag } from "./ui";

// ---------- Photos ----------

/** A photo of the category's commodity; `seed` (e.g. the listing slug) picks one of its photos, always the same one. */
export function photoFor(category: string, seed = "") {
  const list = PHOTOS[category];
  if (!list?.length) return null;
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return list[h % list.length];
}

/** Commodity photo, cross-faded in. `shade` darkens the bottom so text can sit on it. */
export function CommodityPhoto({
  category,
  seed,
  height = 120,
  width,
  radius = 14,
  credit,
  shade,
  style,
  children,
}: {
  category: string;
  seed?: string;
  height?: number;
  width?: number;
  radius?: number;
  /** Show the photographer and licence under the photo. */
  credit?: boolean;
  shade?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}) {
  const p = photoFor(category, seed);
  return (
    <View style={style}>
      <View style={{ height, width, borderRadius: radius, overflow: "hidden", backgroundColor: colors.panel2 }}>
        {p && <Image source={p.src} style={StyleSheet.absoluteFill} contentFit="cover" transition={260} accessibilityIgnoresInvertColors />}
        {shade && <LinearGradient colors={["rgba(5,10,23,0)", "rgba(5,10,23,0.25)", "rgba(5,10,23,0.88)"]} locations={[0.35, 0.6, 1]} style={StyleSheet.absoluteFill} />}
        {children}
      </View>
      {credit && p && <PhotoCreditLine credit={p.credit} />}
    </View>
  );
}

export function PhotoCreditLine({ credit, style }: { credit: PhotoCredit; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable onPress={() => Linking.openURL(credit.source)} style={style} accessibilityRole="link">
      <Text style={[s.fine, { fontSize: 11, marginTop: 4 }]} numberOfLines={1}>
        Photo: {credit.author} · {credit.license} · Wikimedia Commons
      </Text>
    </Pressable>
  );
}

/** Frosted pill for text over photos. */
export function GlassPill({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const inner = <View style={{ flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 5 }}>{children}</View>;
  return (
    <View style={[{ borderRadius: 999, overflow: "hidden", borderWidth: StyleSheet.hairlineWidth, borderColor: "rgba(255,255,255,0.22)" }, style]}>
      {Platform.OS === "ios" ? (
        <BlurView intensity={40} tint="dark">
          {inner}
        </BlurView>
      ) : (
        <View style={{ backgroundColor: "rgba(5,10,23,0.66)" }}>{inner}</View>
      )}
    </View>
  );
}

// ---------- Badges ----------

export function LevelBadge({ level, onPhoto }: { level: Level; onPhoto?: boolean }) {
  const icon = level === "trusted" ? "shield-checkmark" : level === "verified" ? "checkmark-circle" : "ellipse-outline";
  const c = level === "listed" ? (onPhoto ? colors.ink2 : colors.muted) : colors.gold;
  return (
    <Row gap={4}>
      <Ionicons name={icon} size={13} color={c} />
      <Text style={{ color: c, fontSize: 12, fontWeight: "600" }}>{levelLabel[level]}</Text>
    </Row>
  );
}

/** Bookmark toggle for the shortlist (compare). */
export function SaveButton({ slug, size = 20, boxed = true }: { slug: string; size?: number; boxed?: boolean }) {
  const saved = useSaved().shortlist.includes(slug);
  return (
    <PressableScale
      onPress={() => {
        haptic.select();
        toggleShortlist(slug);
      }}
      haptics={false}
      scaleTo={0.85}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={saved ? "Remove from shortlist" : "Add to shortlist"}
      style={boxed ? { backgroundColor: "rgba(5,10,23,0.6)", borderRadius: 999, padding: 8, borderWidth: StyleSheet.hairlineWidth, borderColor: "rgba(255,255,255,0.2)" } : undefined}
    >
      <Ionicons name={saved ? "bookmark" : "bookmark-outline"} size={size} color={saved ? colors.gold : colors.ink} />
    </PressableScale>
  );
}

/** Small icon + text pill used for quick facts on cards. */
export function Fact({ icon, text }: { icon: React.ComponentProps<typeof Ionicons>["name"]; text: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: colors.bg2, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 5 }}>
      <Ionicons name={icon} size={12} color={colors.gold} />
      <Text style={{ color: colors.ink2, fontSize: 12 }}>{text}</Text>
    </View>
  );
}

function Price({ value, size = 20 }: { value: number; size?: number }) {
  return (
    <Text style={[{ color: colors.ink, fontSize: size, fontWeight: "800", letterSpacing: -0.3 }, mono]}>
      {inr(value)}
      <Text style={{ color: colors.muted, fontSize: size * 0.62, fontWeight: "500" }}>/kg</Text>
    </Text>
  );
}

// ---------- Listing cards ----------

/** The main listing card: photo with overlays, title, price and quick facts. `compact` is the carousel size. */
export const ListingCard = memo(function ListingCard({ item, compact, width }: { item: CardListing; compact?: boolean; width?: number }) {
  return (
    <Card onPress={() => router.push(`/listing/${item.slug}`)} style={[{ padding: 0, overflow: "hidden" }, compact && { width: width ?? 264 }]}>
      <CommodityPhoto category={item.category.slug} seed={item.slug} height={compact ? 150 : 190} radius={0} shade>
        <View style={{ position: "absolute", top: 10, left: 10, right: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
          <Row gap={6} style={{ flexWrap: "wrap", flex: 1 }}>
            <GlassPill>
              <Text style={{ color: colors.ink, fontSize: 11.5, fontWeight: "700" }}>{item.category.name}</Text>
            </GlassPill>
            {item.featured && (
              <GlassPill>
                <Ionicons name="star" size={11} color={colors.gold} />
                <Text style={{ color: colors.gold, fontSize: 11.5, fontWeight: "700" }}>Featured</Text>
              </GlassPill>
            )}
          </Row>
          <SaveButton slug={item.slug} size={16} />
        </View>
        <View style={{ position: "absolute", left: 14, right: 14, bottom: 12 }}>
          <Row gap={5}>
            <Ionicons name="location" size={13} color={colors.gold2} />
            <Text style={{ color: colors.ink, fontSize: 13, fontWeight: "600" }} numberOfLines={1}>
              {item.origin}
            </Text>
            {item.labReport && (
              <>
                <Text style={{ color: colors.ink2 }}>·</Text>
                <Ionicons name="flask" size={12} color={colors.info} />
                <Text style={{ color: colors.ink2, fontSize: 12.5 }}>Lab report</Text>
              </>
            )}
          </Row>
        </View>
      </CommodityPhoto>
      <View style={{ padding: 14 }}>
        <Text style={[s.h3, { fontSize: compact ? 15 : 17 }]} numberOfLines={compact ? 1 : 2}>
          {item.title}
        </Text>
        <Text style={[s.fine, { marginTop: 2 }]} numberOfLines={1}>
          {item.form}
          {item.grade ? ` · ${item.grade}` : ""}
        </Text>
        <Row style={{ justifyContent: "space-between", alignItems: "flex-end", marginTop: 10 }}>
          <View>
            <Price value={item.price} size={compact ? 18 : 21} />
            <Text style={[s.fine, mono, { fontSize: 11.5 }]}>≈ {usdMt(item.price)}/MT · indicative</Text>
          </View>
          {!compact && <LevelBadge level={item.supplier.level} />}
        </Row>
        {!compact && (
          <>
            <Row style={{ flexWrap: "wrap", marginTop: 12 }} gap={6}>
              <Fact icon="cube-outline" text={`MOQ ${qty(item.moqKg)}`} />
              <Fact icon="layers-outline" text={`${qty(item.stockKg)} in stock`} />
              <Fact icon="time-outline" text={`${item.leadTimeDays}d dispatch`} />
            </Row>
            <Row style={{ marginTop: 12, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line2 }} gap={10}>
              <Avatar name={item.supplier.name} size={28} />
              <Text style={{ color: colors.ink2, fontSize: 13, fontWeight: "600", flex: 1 }} numberOfLines={1}>
                {item.supplier.name}
              </Text>
              <Text style={s.fine}>{item.supplier.state}</Text>
            </Row>
          </>
        )}
      </View>
    </Card>
  );
});

/** Half-width tile for the two-column grid. */
export const ListingTile = memo(function ListingTile({ item }: { item: CardListing }) {
  return (
    <Card onPress={() => router.push(`/listing/${item.slug}`)} style={{ padding: 0, overflow: "hidden", flex: 1 }}>
      <CommodityPhoto category={item.category.slug} seed={item.slug} height={128} radius={0} shade>
        <View style={{ position: "absolute", top: 8, right: 8 }}>
          <SaveButton slug={item.slug} size={14} />
        </View>
        <Text style={{ position: "absolute", left: 10, bottom: 8, color: colors.ink, fontSize: 11.5, fontWeight: "700" }} numberOfLines={1}>
          {item.origin}
        </Text>
      </CommodityPhoto>
      <View style={{ padding: 10 }}>
        <Text style={{ color: colors.ink, fontSize: 14, fontWeight: "700", minHeight: 36 }} numberOfLines={2}>
          {item.title}
        </Text>
        <View style={{ marginTop: 6 }}>
          <Price value={item.price} size={16} />
        </View>
        <Text style={[s.fine, { fontSize: 11 }]} numberOfLines={1}>
          MOQ {qty(item.moqKg)}
        </Text>
      </View>
    </Card>
  );
});

/** Full-width hero slide for Home. */
export function HeroSlide({ item, width }: { item: CardListing; width: number }) {
  return (
    <PressableScale onPress={() => router.push(`/listing/${item.slug}`)} scaleTo={0.98} style={{ width }}>
      <CommodityPhoto category={item.category.slug} seed={item.slug} height={236} radius={22} shade>
        <View style={{ position: "absolute", top: 14, left: 14, right: 14, flexDirection: "row", justifyContent: "space-between" }}>
          <GlassPill>
            <Ionicons name="star" size={11} color={colors.gold} />
            <Text style={{ color: colors.ink, fontSize: 12, fontWeight: "700" }}>{item.featured ? "Featured" : "Trending"}</Text>
          </GlassPill>
          <SaveButton slug={item.slug} size={16} />
        </View>
        <View style={{ position: "absolute", left: 18, right: 18, bottom: 16 }}>
          <Text style={{ color: colors.gold2, fontSize: 12, fontWeight: "700", letterSpacing: 1.2, textTransform: "uppercase" }}>
            {item.category.name} · {item.origin}
          </Text>
          <Text style={{ color: colors.ink, fontSize: 22, fontWeight: "800", letterSpacing: -0.4, marginTop: 4 }} numberOfLines={2}>
            {item.title}
          </Text>
          <Row style={{ justifyContent: "space-between", marginTop: 8 }}>
            <Price value={item.price} size={20} />
            <LevelBadge level={item.supplier.level} onPhoto />
          </Row>
        </View>
      </CommodityPhoto>
    </PressableScale>
  );
}

/** Photo tile for a category. */
export function CategoryTile({ slug, name, count, width = 132, height = 150 }: { slug: string; name: string; count: number; width?: number; height?: number }) {
  return (
    <PressableScale onPress={() => router.push({ pathname: "/market", params: { category: slug } })} scaleTo={0.95} style={{ width }} accessibilityRole="button" accessibilityLabel={`${name}, ${count} offers`}>
      <CommodityPhoto category={slug} seed={slug} height={height} radius={18} shade>
        <View style={{ position: "absolute", left: 12, right: 12, bottom: 10 }}>
          <Text style={{ color: colors.ink, fontSize: 15, fontWeight: "800" }} numberOfLines={2}>
            {name}
          </Text>
          <Text style={{ color: colors.gold2, fontSize: 12, fontWeight: "600", marginTop: 2 }}>
            {count} offer{count === 1 ? "" : "s"}
          </Text>
        </View>
      </CommodityPhoto>
    </PressableScale>
  );
}

// ---------- Buying requests ----------

export function RfqCard({ rfq, onPress }: { rfq: Pick<PublicRfq, "ref" | "commodity" | "quantity" | "destination" | "incoterm" | "targetPrice" | "createdAt" | "category"> & { isSample?: boolean }; onPress?: () => void }) {
  return (
    <Card onPress={onPress ?? (() => router.push(`/rfq/${rfq.ref}`))} style={{ padding: 12 }}>
      <Row style={{ alignItems: "stretch" }} gap={12}>
        {rfq.category ? (
          <CommodityPhoto category={rfq.category.slug} seed={rfq.ref} height={92} width={84} radius={14} />
        ) : (
          <View style={{ width: 84, height: 92, borderRadius: 14, backgroundColor: colors.panel2, alignItems: "center", justifyContent: "center" }}>
            <Ionicons name="document-text-outline" size={26} color={colors.muted} />
          </View>
        )}
        <View style={{ flex: 1, justifyContent: "space-between" }}>
          <View>
            <Row style={{ justifyContent: "space-between" }}>
              <Row gap={5}>
                <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: colors.up }} />
                <Text style={[s.fine, { fontSize: 11.5 }]}>Open · {ago(rfq.createdAt)}</Text>
              </Row>
              <Text style={[s.fine, mono, { fontSize: 11 }]}>{rfq.ref}</Text>
            </Row>
            <Text style={[s.h3, { marginTop: 4 }]} numberOfLines={2}>
              {rfq.commodity}
            </Text>
          </View>
          <Row style={{ flexWrap: "wrap", marginTop: 8 }} gap={6}>
            <Fact icon="cube-outline" text={rfq.quantity} />
            <Fact icon="navigate-outline" text={rfq.destination} />
            {rfq.incoterm && <Fact icon="boat-outline" text={rfq.incoterm} />}
          </Row>
        </View>
      </Row>
      {(rfq.targetPrice || rfq.isSample) && (
        <Row style={{ marginTop: 10 }} gap={6}>
          {rfq.targetPrice && <Tag tone="gold">Target {rfq.targetPrice}</Tag>}
          {rfq.isSample && <Tag>Sample</Tag>}
        </Row>
      )}
    </Card>
  );
}

// ---------- Suppliers ----------

/** Directory card: photo strip of what they sell, monogram, name and stats. */
export function SupplierCard({ x }: { x: SupplierCardData }) {
  const slugs = (x.categorySlugs ?? []).filter((c) => PHOTOS[c]).slice(0, 3);
  return (
    <Card onPress={() => router.push(`/supplier/${x.slug}`)} style={{ padding: 0, overflow: "hidden" }}>
      <View style={{ height: 92, flexDirection: "row", backgroundColor: colors.panel2 }}>
        {slugs.map((c) => (
          <CommodityPhoto key={c} category={c} seed={x.slug} height={92} radius={0} style={{ flex: 1 }} />
        ))}
        <LinearGradient colors={["rgba(12,22,46,0)", colors.panel]} locations={[0.2, 1]} style={StyleSheet.absoluteFill} />
      </View>
      <View style={{ paddingHorizontal: 14, paddingBottom: 14, marginTop: -26 }}>
        <Row style={{ alignItems: "flex-end", justifyContent: "space-between" }}>
          <View style={{ borderRadius: 16, borderWidth: 3, borderColor: colors.panel }}>
            <Avatar name={x.name} size={52} />
          </View>
          <LevelBadge level={x.level} />
        </Row>
        <Text style={[s.h3, { fontSize: 17, marginTop: 8 }]} numberOfLines={1}>
          {x.name}
        </Text>
        <Row gap={4} style={{ marginTop: 2 }}>
          <Ionicons name="location-outline" size={13} color={colors.muted} />
          <Text style={s.fine}>
            {x.city}, {x.state}
            {x.sinceYear ? ` · since ${x.sinceYear}` : ""}
          </Text>
        </Row>
        {x.about ? (
          <Text style={[s.p, { fontSize: 13.5, marginTop: 8, lineHeight: 19 }]} numberOfLines={2}>
            {x.about}
          </Text>
        ) : null}
        <Row style={{ flexWrap: "wrap", marginTop: 10 }} gap={6}>
          <Fact icon="pricetags-outline" text={`${x.listingCount} offer${x.listingCount === 1 ? "" : "s"}`} />
          {x.rating !== null && <Fact icon="star" text={x.rating.toFixed(1)} />}
          {x.responseHours !== null && <Fact icon="chatbubble-ellipses-outline" text={`~${x.responseHours}h reply`} />}
          {x.categories.slice(0, 2).map((c) => (
            <Tag key={c}>{c}</Tag>
          ))}
          {x.isSample && <Tag>Sample</Tag>}
        </Row>
      </View>
    </Card>
  );
}

// ---------- Offers ----------

export function Meta({ icon, text }: { icon: React.ComponentProps<typeof Ionicons>["name"]; text: string }) {
  return (
    <Row gap={4}>
      <Ionicons name={icon} size={14} color={colors.muted} />
      <Text style={{ color: colors.ink2, fontSize: 13 }}>{text}</Text>
    </Row>
  );
}

/** One priced offer, as buyers and suppliers see it. */
export function OfferCard({ offer, best, children }: { offer: OfferView; best?: boolean; children?: React.ReactNode }) {
  const expired = !!offer.validUntil && new Date(offer.validUntil) < new Date();
  return (
    <Card style={best ? { borderColor: colors.gold + "88" } : undefined}>
      <Row style={{ justifyContent: "space-between" }}>
        <Text style={[s.fine, mono]}>{offer.ref}</Text>
        <Row gap={6}>
          {best && <Tag tone="gold">Best price</Tag>}
          {expired && offer.status === "shared" ? <Tag tone="down">Expired</Tag> : <StatusPill status={offer.status} />}
        </Row>
      </Row>
      <Text style={[s.h3, { marginTop: 6 }]}>{offer.supplierName}</Text>
      <Text style={[{ color: colors.ink, fontSize: 22, fontWeight: "700", marginTop: 6 }, mono]}>
        {money(offer.price, offer.currency)}
        <Text style={{ color: colors.muted, fontSize: 14, fontWeight: "400" }}>/{offer.unit}</Text>
      </Text>
      <Text style={[s.fine, mono]}>≈ ${Math.round(offer.usdMt).toLocaleString("en-US")}/MT</Text>
      <View style={{ marginTop: 10, gap: 4 }}>
        <Meta icon="cube-outline" text={offer.quantity} />
        {(offer.incoterm || offer.port) && <Meta icon="boat-outline" text={[offer.incoterm, offer.port].filter(Boolean).join(" · ")} />}
        {offer.leadTimeDays !== null && <Meta icon="time-outline" text={`Dispatch in ${offer.leadTimeDays} days`} />}
        {offer.validUntil && <Meta icon="calendar-outline" text={`Valid until ${shortDate(offer.validUntil)}`} />}
      </View>
      {offer.notes && <P style={{ marginTop: 10 }}>{offer.notes}</P>}
      {offer.buyerNote && <P muted style={{ marginTop: 6 }}>Buyer note: {offer.buyerNote}</P>}
      {offer.adminNote && <P muted style={{ marginTop: 6 }}>Internal note: {offer.adminNote}</P>}
      {children}
    </Card>
  );
}
