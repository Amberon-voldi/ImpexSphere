import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CommodityPhoto, GlassPill } from "@/components/market";
import { FadeIn } from "@/components/motion";
import { Button, Card, ErrorState, FactTile, Ionicons, Notice, P, Row, s, SectionHeader, SkeletonDetail, StatusPill, Tag } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { ago, shortDate } from "@/lib/format";
import { useApi } from "@/lib/query";
import { colors, mono } from "@/lib/theme";
import type { OfferStatus, PublicRfq } from "@/lib/types";

type Data = { rfq: PublicRfq; myOffer: { id: string; ref: string; status: OfferStatus; threadId: string | null } | null };

const HERO = 280;

export default function RfqScreen() {
  const { ref } = useLocalSearchParams<{ ref: string }>();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const { data, error, isLoading, refresh } = useApi<Data>(`/api/m/rfqs/${ref}`);
  const header = <Stack.Screen options={{ title: "", headerTransparent: true }} />;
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
        <Stack.Screen options={{ title: "Buying request", headerTransparent: false }} />
        <ErrorState error={error} onRetry={refresh} />
      </>
    );
  const r = data.rfq;
  const delivery = r.deliveryBy && !isNaN(Date.parse(r.deliveryBy)) ? shortDate(r.deliveryBy) : r.deliveryBy;
  const details = { ref: r.ref, title: `${r.ref} · ${r.commodity}` };

  // What the pinned bar offers depends on who is looking.
  const action = data.myOffer ? (
    <Button title="Open conversation" icon="chatbubbles-outline" style={{ flex: 1 }} disabled={!data.myOffer.threadId} onPress={() => router.push(`/thread/${data.myOffer!.threadId}`)} />
  ) : user?.supplier ? (
    <Button title="Send a quotation" icon="paper-plane" style={{ flex: 1 }} onPress={() => router.push({ pathname: "/offer", params: { rfq: r.ref, title: details.title } })} />
  ) : (
    <>
      {!user && <Button title="Sign in" variant="ghost" onPress={() => router.push("/login")} />}
      <Button title="Send your details" icon="paper-plane" style={{ flex: 1 }} onPress={() => router.push({ pathname: "/rfq/respond", params: details })} />
    </>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {header}
      <ScrollView contentContainerStyle={{ paddingBottom: 110 + insets.bottom }}>
        {r.category ? (
          <CommodityPhoto category={r.category.slug} seed={r.ref} height={HERO} radius={0} shade>
            <LinearGradient colors={["rgba(5,10,23,0.7)", "rgba(5,10,23,0)"]} style={{ position: "absolute", top: 0, left: 0, right: 0, height: 110 }} />
            <View style={{ position: "absolute", left: 18, right: 18, bottom: 22 }}>
              <Row gap={6}>
                <GlassPill>
                  <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: colors.up }} />
                  <Text style={{ color: colors.ink, fontSize: 12, fontWeight: "700" }}>Open</Text>
                </GlassPill>
                <GlassPill>
                  <Text style={[{ color: colors.ink, fontSize: 12, fontWeight: "600" }, mono]}>{r.ref}</Text>
                </GlassPill>
              </Row>
              <Text style={{ color: colors.ink, fontSize: 28, fontWeight: "800", letterSpacing: -0.6, marginTop: 10 }}>{r.commodity}</Text>
              <Text style={{ color: colors.ink2, marginTop: 2 }}>
                {r.category.name} · posted {ago(r.createdAt)}
              </Text>
            </View>
          </CommodityPhoto>
        ) : (
          <View style={{ paddingTop: insets.top + 60, paddingHorizontal: 18 }}>
            <Text style={[s.fine, mono]}>{r.ref}</Text>
            <Text style={[s.h1, { marginTop: 6 }]}>{r.commodity}</Text>
          </View>
        )}

        <View style={{ paddingHorizontal: 18, paddingTop: 18 }}>
          <FadeIn>
            <Row gap={10}>
              <FactTile icon="cube-outline" value={r.quantity} label="Quantity" />
              <FactTile icon="navigate-outline" value={r.destination} label="Destination" />
            </Row>
            <Row gap={10} style={{ marginTop: 10 }}>
              <FactTile icon="boat-outline" value={r.incoterm ?? "Open"} label="Incoterm" />
              <FactTile icon="calendar-outline" value={delivery ?? "Flexible"} label="Needed by" />
            </Row>
            {(r.targetPrice || r.isSample) && (
              <Row style={{ marginTop: 12 }} gap={6}>
                {r.targetPrice && <Tag tone="gold">Target {r.targetPrice}</Tag>}
                {r.isSample && <Tag>Sample data</Tag>}
              </Row>
            )}
          </FadeIn>

          {r.specs ? (
            <FadeIn index={1}>
              <SectionHeader title="What they need" />
              <Card>
                <P style={{ lineHeight: 23 }}>{r.specs}</P>
              </Card>
            </FadeIn>
          ) : null}

          <FadeIn index={2}>
            {data.myOffer ? (
              <Card style={{ marginTop: 20, borderColor: colors.gold + "55" }}>
                <Row style={{ justifyContent: "space-between" }}>
                  <Text style={s.h3}>Your quotation</Text>
                  <StatusPill status={data.myOffer.status} />
                </Row>
                <Text style={[s.fine, mono]}>{data.myOffer.ref}</Text>
              </Card>
            ) : (
              <View style={{ flexDirection: "row", gap: 12, marginTop: 20, padding: 14, borderRadius: 16, backgroundColor: colors.gold + "10", borderWidth: 1, borderColor: colors.gold + "33" }}>
                <Ionicons name="shield-checkmark" size={22} color={colors.gold} />
                <Text style={[s.p, { flex: 1, fontSize: 13.5, lineHeight: 20 }]}>
                  {user?.supplier
                    ? "Send your price and terms. Our trade desk reviews every quotation before the buyer sees it."
                    : "Supplier without an account? Send your details and our trade desk will follow up with you."}
                </Text>
              </View>
            )}
            {user?.supplier?.status === "pending" && !data.myOffer && <Notice tone="info">Your company is still being reviewed, but you can already send quotations.</Notice>}
          </FadeIn>
        </View>
      </ScrollView>

      <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line2, overflow: "hidden" }}>
        {Platform.OS === "ios" ? <BlurView intensity={70} tint="dark" style={StyleSheet.absoluteFill} /> : <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg + "f2" }]} />}
        <Row style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12 + insets.bottom }} gap={10}>
          {action}
        </Row>
      </View>
    </View>
  );
}
