import * as Linking from "expo-linking";
import { router } from "expo-router";
import { memo } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { PHOTOS, type PhotoCredit } from "@/lib/photos";
import { ago, inr, levelLabel, money, qty, shortDate, usdMt } from "@/lib/format";
import { colors, mono } from "@/lib/theme";
import { toggleShortlist, useSaved } from "@/lib/saved";
import type { CardListing, Level, OfferView, PublicRfq } from "@/lib/types";
import { Card, Ionicons, P, Row, s, StatusPill, Tag } from "./ui";

// ---------- Art & badges ----------

/** A photo of the category's commodity; `seed` (e.g. the listing slug) picks one of its photos, always the same one. */
export function photoFor(category: string, seed = "") {
  const list = PHOTOS[category];
  if (!list?.length) return null;
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return list[h % list.length];
}

export function CommodityPhoto({
  category,
  seed,
  height = 120,
  width,
  radius = 14,
  credit,
}: {
  category: string;
  seed?: string;
  height?: number;
  width?: number;
  radius?: number;
  /** Show the photographer and licence under the photo. */
  credit?: boolean;
}) {
  const p = photoFor(category, seed);
  return (
    <View>
      <View style={{ height, width, borderRadius: radius, overflow: "hidden", backgroundColor: colors.panel2 }}>
        {p && <Image source={p.src} style={{ width: "100%", height: "100%" }} resizeMode="cover" accessibilityIgnoresInvertColors />}
      </View>
      {credit && p && <PhotoCreditLine credit={p.credit} />}
    </View>
  );
}

export function PhotoCreditLine({ credit }: { credit: PhotoCredit }) {
  return (
    <Text style={[s.fine, { fontSize: 11, marginTop: 4 }]} numberOfLines={1} onPress={() => Linking.openURL(credit.source)}>
      Photo: {credit.author} · {credit.license} · Wikimedia Commons
    </Text>
  );
}

export function LevelBadge({ level }: { level: Level }) {
  const icon = level === "trusted" ? "shield-checkmark" : level === "verified" ? "checkmark-circle" : "ellipse-outline";
  const c = level === "listed" ? colors.muted : colors.gold;
  return (
    <Row gap={4}>
      <Ionicons name={icon} size={13} color={c} />
      <Text style={{ color: c, fontSize: 12, fontWeight: "600" }}>{levelLabel[level]}</Text>
    </Row>
  );
}

// ---------- Cards ----------

/** Bookmark toggle for the shortlist (compare). */
export function SaveButton({ slug, size = 20, boxed = true }: { slug: string; size?: number; boxed?: boolean }) {
  const saved = useSaved().shortlist.includes(slug);
  return (
    <Pressable
      onPress={() => toggleShortlist(slug)}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={saved ? "Remove from shortlist" : "Add to shortlist"}
      style={boxed ? { backgroundColor: "rgba(5,10,23,0.72)", borderRadius: 999, padding: 7 } : undefined}
    >
      <Ionicons name={saved ? "bookmark" : "bookmark-outline"} size={size} color={saved ? colors.gold : colors.ink} />
    </Pressable>
  );
}

export const ListingCard = memo(function ListingCard({ item, compact }: { item: CardListing; compact?: boolean }) {
  return (
    <Card onPress={() => router.push(`/listing/${item.slug}`)} style={compact ? { width: 250 } : undefined}>
      <View>
        <CommodityPhoto category={item.category.slug} seed={item.slug} height={compact ? 110 : 150} />
        <View style={{ position: "absolute", top: 8, right: 8 }}>
          <SaveButton slug={item.slug} size={16} />
        </View>
      </View>
      <Row style={{ marginTop: 12, flexWrap: "wrap" }} gap={6}>
        <Tag>{item.category.name}</Tag>
        {item.featured && <Tag tone="gold">Featured</Tag>}
        {item.labReport && <Tag tone="info">Lab report</Tag>}
        {item.isSample && <Tag>Sample</Tag>}
      </Row>
      <Text style={[s.h3, { marginTop: 8 }]} numberOfLines={2}>
        {item.title}
      </Text>
      <Text style={[s.fine, { marginTop: 2 }]} numberOfLines={1}>
        {item.form} · {item.origin}
        {item.grade ? ` · ${item.grade}` : ""}
      </Text>
      <View style={{ marginTop: 12 }}>
        <Text style={[{ color: colors.ink, fontSize: 20, fontWeight: "700" }, mono]}>
          {inr(item.price)}
          <Text style={{ color: colors.muted, fontSize: 13, fontWeight: "400" }}>/kg</Text>
        </Text>
        <Text style={[s.fine, mono]}>≈ {usdMt(item.price)}/MT · indicative</Text>
      </View>
      {!compact && (
        <Row style={{ justifyContent: "space-between", marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.line }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.ink2, fontSize: 13, fontWeight: "600" }} numberOfLines={1}>
              {item.supplier.name}
            </Text>
            <LevelBadge level={item.supplier.level} />
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={s.fine}>Stock {qty(item.stockKg)}</Text>
            <Text style={s.fine}>MOQ {qty(item.moqKg)}</Text>
          </View>
        </Row>
      )}
    </Card>
  );
});

export function RfqCard({ rfq, onPress }: { rfq: Pick<PublicRfq, "ref" | "commodity" | "quantity" | "destination" | "incoterm" | "targetPrice" | "createdAt" | "category"> & { isSample?: boolean }; onPress?: () => void }) {
  return (
    <Card onPress={onPress ?? (() => router.push(`/rfq/${rfq.ref}`))}>
      <Row style={{ justifyContent: "space-between" }}>
        <Text style={[s.fine, mono]}>{rfq.ref}</Text>
        <Text style={s.fine}>{ago(rfq.createdAt)}</Text>
      </Row>
      <Row style={{ marginTop: 8, alignItems: "flex-start" }} gap={12}>
        {rfq.category && <CommodityPhoto category={rfq.category.slug} seed={rfq.ref} height={56} width={56} radius={10} />}
        <Text style={[s.h3, { flex: 1 }]}>{rfq.commodity}</Text>
      </Row>
      <Row style={{ marginTop: 6, flexWrap: "wrap" }} gap={10}>
        <Meta icon="cube-outline" text={rfq.quantity} />
        <Meta icon="location-outline" text={rfq.destination} />
        {rfq.incoterm && <Meta icon="boat-outline" text={rfq.incoterm} />}
      </Row>
      <Row style={{ marginTop: 10, flexWrap: "wrap" }} gap={6}>
        {rfq.category && <Tag>{rfq.category.name}</Tag>}
        {rfq.targetPrice && <Tag tone="gold">Target {rfq.targetPrice}</Tag>}
        {rfq.isSample && <Tag>Sample</Tag>}
      </Row>
    </Card>
  );
}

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
