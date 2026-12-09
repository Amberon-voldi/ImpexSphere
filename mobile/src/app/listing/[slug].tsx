import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, Share, Text, View } from "react-native";
import { CommodityPhoto, LevelBadge, ListingCard, SaveButton } from "@/components/market";
import { Button, Card, ErrorState, Field, H1, Ionicons, KV, Loading, Notice, P, Row, s, Screen, SectionHeader, Tag } from "@/components/ui";
import { webUrl } from "@/lib/api";
import { ago, inr, qty, usdMt, USD_INR } from "@/lib/format";
import { useApi } from "@/lib/query";
import { markViewed } from "@/lib/saved";
import { colors, mono } from "@/lib/theme";
import type { ListingDetail } from "@/lib/types";

type Data = { listing: ListingDetail };

export default function ListingScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data, error, isLoading, refresh, pulling } = useApi<Data>(`/api/m/listings/${slug}`);
  const [mt, setMt] = useState("");
  const found = !!data;
  useEffect(() => {
    if (found && slug) markViewed(slug);
  }, [found, slug]);

  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorState error={error} onRetry={refresh} />;
  const l = data.listing;
  const tonnes = Number(mt.replace(/,/g, "")) || 0;
  const unavailable = l.status !== "active";

  return (
    <Screen onRefresh={refresh} refreshing={pulling}>
      <Stack.Screen
        options={{
          title: l.category.name,
          headerRight: () => (
            <Row gap={18}>
              <SaveButton slug={l.slug} size={22} boxed={false} />
              <Ionicons
                name="share-outline"
                size={22}
                color={colors.ink}
                accessibilityLabel="Share"
                onPress={() => Share.share({ message: `${l.title} — ${inr(l.price)}/kg on ImpexSphere\n${webUrl(`/marketplace/${l.slug}`)}` })}
              />
            </Row>
          ),
        }}
      />
      <CommodityPhoto category={l.category.slug} seed={l.slug} height={240} credit />
      <Row style={{ marginTop: 14, flexWrap: "wrap" }} gap={6}>
        {l.featured && <Tag tone="gold">Featured</Tag>}
        {l.labReport && <Tag tone="info">Lab report</Tag>}
        {l.isSample && <Tag>Sample data</Tag>}
        {unavailable && <Tag tone="down">{l.status === "sold_out" ? "Sold out" : "Paused"}</Tag>}
        <Tag>Updated {ago(l.updatedAt)}</Tag>
      </Row>
      <H1 style={{ marginTop: 10 }}>{l.title}</H1>
      <P muted>
        {l.form} · {l.origin}
        {l.grade ? ` · ${l.grade}` : ""}
        {l.variety ? ` · ${l.variety}` : ""}
      </P>

      <Card style={{ marginTop: 16 }}>
        <Row style={{ justifyContent: "space-between", alignItems: "flex-end" }}>
          <View>
            <Text style={s.fine}>Indicative price</Text>
            <Text style={[{ color: colors.ink, fontSize: 30, fontWeight: "700" }, mono]}>
              {inr(l.price)}
              <Text style={{ color: colors.muted, fontSize: 16, fontWeight: "400" }}>/kg</Text>
            </Text>
            <Text style={[s.fine, mono]}>≈ {usdMt(l.price)}/MT at ₹{USD_INR}/$</Text>
          </View>
        </Row>
        <P muted style={{ marginTop: 10, fontSize: 13 }}>The supplier confirms the final price in their quotation. Request a quote for a firm price.</P>
      </Card>

      <Row style={{ marginTop: 16 }} gap={10}>
        <Button title="Request a quote" icon="pricetag" style={{ flex: 1 }} disabled={unavailable} onPress={() => router.push({ pathname: "/quote", params: { listing: l.slug, title: l.title, mode: "quote" } })} />
        <Button title="Sample" icon="flask-outline" variant="ghost" disabled={unavailable} onPress={() => router.push({ pathname: "/quote", params: { listing: l.slug, title: l.title, mode: "sample" } })} />
      </Row>

      {l.summary ? <P style={{ marginTop: 20 }}>{l.summary}</P> : null}

      <SectionHeader title="Offer details" />
      <Card style={{ paddingVertical: 6 }}>
        <KV k="Available stock" v={qty(l.stockKg)} />
        <KV k="Minimum order" v={qty(l.moqKg)} />
        <KV k="Dispatch" v={`${l.leadTimeDays} days`} />
        <KV k="Incoterms" v={l.incoterms.join(", ")} />
        <KV k="Packing" v={l.packing} />
        {l.specs.map(([k, v]) => (
          <KV key={k} k={k} v={v} />
        ))}
      </Card>
      {l.certifications.length > 0 && (
        <Row style={{ flexWrap: "wrap", marginTop: 12 }} gap={6}>
          {l.certifications.map((c) => (
            <Tag key={c} tone="up">
              {c}
            </Tag>
          ))}
        </Row>
      )}

      <SectionHeader title="Order value" />
      <Card>
        <Field label="Quantity (MT)" value={mt} onChangeText={setMt} keyboardType="decimal-pad" placeholder={`MOQ ${qty(l.moqKg)}`} />
        <Row style={{ justifyContent: "space-between" }}>
          <Text style={s.fine}>Estimated value</Text>
          <Text style={[{ color: colors.gold, fontWeight: "700", fontSize: 18 }, mono]}>
            {inr(Math.round(tonnes * 1000 * l.price))} · ${Math.round((tonnes * 1000 * l.price) / USD_INR).toLocaleString("en-US")}
          </Text>
        </Row>
        {tonnes > 0 && tonnes * 1000 < l.moqKg && <Text style={[s.fine, { color: colors.down, marginTop: 6 }]}>Below the minimum order of {qty(l.moqKg)}.</Text>}
      </Card>

      <SectionHeader title="Supplier" />
      <Card onPress={() => router.push(`/supplier/${l.supplier.slug}`)}>
        <Row style={{ justifyContent: "space-between" }}>
          <View style={{ flex: 1 }}>
            <Text style={s.h3}>{l.supplier.name}</Text>
            <Text style={s.fine}>
              {l.supplier.city}, {l.supplier.state}
              {l.supplierFull.sinceYear ? ` · since ${l.supplierFull.sinceYear}` : ""}
            </Text>
            <View style={{ marginTop: 6 }}>
              <LevelBadge level={l.supplier.level} />
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.muted} />
        </Row>
        <Row style={{ marginTop: 12, flexWrap: "wrap" }} gap={14}>
          {l.supplier.rating !== null && <Text style={s.fine}>★ {l.supplier.rating.toFixed(1)}</Text>}
          {l.supplierFull.responseHours !== null && <Text style={s.fine}>Replies in ~{l.supplierFull.responseHours}h</Text>}
          <Text style={s.fine}>{l.supplierFull.completedTrades} trades</Text>
        </Row>
      </Card>
      <Notice tone="info">Your contact details go to the ImpexSphere trade desk, not to the supplier. We handle the paperwork, quality checks and shipping.</Notice>

      {l.related.length > 0 && (
        <>
          <SectionHeader title={`More ${l.category.name}`} />
          <FlatList
            horizontal
            data={l.related}
            keyExtractor={(r) => r.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 12 }}
            renderItem={({ item }) => <ListingCard item={item} compact />}
          />
        </>
      )}
    </Screen>
  );
}
