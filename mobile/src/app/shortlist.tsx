import { router, Stack } from "expo-router";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { CommodityPhoto, LevelBadge } from "@/components/market";
import { Button, Empty, ErrorState, Ionicons, Loading, P, s } from "@/components/ui";
import { inr, levelLabel, qty, usdMt } from "@/lib/format";
import { useApi } from "@/lib/query";
import { clearShortlist, removeFromShortlist, useSaved } from "@/lib/saved";
import { colors, mono } from "@/lib/theme";
import type { CardListing } from "@/lib/types";

const COL = 168;
const LABEL = 112;

/** Saved listings side by side, like the website's shortlist drawer. */
export default function ShortlistScreen() {
  const { shortlist } = useSaved();
  const { data, error, isLoading, refresh } = useApi<{ listings: CardListing[] }>("/api/m/listings");
  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorState error={error} onRetry={refresh} />;
  const items = shortlist.map((slug) => data.listings.find((l) => l.slug === slug)).filter((l): l is CardListing => !!l);
  const gone = shortlist.length - items.length;
  const cheapest = items.length > 1 ? Math.min(...items.map((l) => l.price)) : null;

  const rows: { label: string; value: (l: CardListing) => React.ReactNode }[] = [
    { label: "Price", value: (l) => <Text style={[{ color: l.price === cheapest ? colors.up : colors.ink, fontWeight: "700", fontSize: 16 }, mono]}>{inr(l.price)}/kg</Text> },
    { label: "≈ US$/MT", value: (l) => <Text style={[s.p, mono]}>{usdMt(l.price)}</Text> },
    { label: "Supplier", value: (l) => <Text style={s.p} numberOfLines={2}>{l.supplier.name}</Text> },
    { label: "Verification", value: (l) => <LevelBadge level={l.supplier.level} /> },
    { label: "Origin", value: (l) => <Text style={s.p}>{l.origin}</Text> },
    { label: "Form", value: (l) => <Text style={s.p}>{l.form}</Text> },
    { label: "Grade", value: (l) => <Text style={s.p}>{l.grade ?? "—"}</Text> },
    { label: "MOQ", value: (l) => <Text style={s.p}>{qty(l.moqKg)}</Text> },
    { label: "Stock", value: (l) => <Text style={s.p}>{qty(l.stockKg)}</Text> },
    { label: "Dispatch", value: (l) => <Text style={s.p}>{l.leadTimeDays} days</Text> },
    { label: "Incoterms", value: (l) => <Text style={s.p}>{l.incoterms.join(", ") || "—"}</Text> },
    { label: "Lab report", value: (l) => <Text style={[s.p, { color: l.labReport ? colors.up : colors.muted }]}>{l.labReport ? "Yes" : "No"}</Text> },
    { label: "Certifications", value: (l) => <Text style={[s.p, { fontSize: 13 }]}>{l.certifications.join(", ") || "—"}</Text> },
  ];

  return (
    <>
      <Stack.Screen
        options={{
          title: `Shortlist${items.length ? ` (${items.length})` : ""}`,
          headerRight: items.length
            ? () => (
                <Pressable
                  hitSlop={10}
                  onPress={() =>
                    Alert.alert("Clear the shortlist?", undefined, [
                      { text: "Cancel", style: "cancel" },
                      { text: "Clear", style: "destructive", onPress: clearShortlist },
                    ])
                  }
                >
                  <Text style={{ color: colors.gold, fontWeight: "600" }}>Clear</Text>
                </Pressable>
              )
            : undefined,
        }}
      />
      {!items.length ? (
        <View style={{ flex: 1, backgroundColor: colors.bg, padding: 16 }}>
          <Empty icon="bookmark-outline" title="Your shortlist is empty" body="Tap the bookmark on any listing to save it here and compare offers side by side.">
            <Button title="Browse the market" style={{ marginTop: 16 }} onPress={() => router.push("/market")} />
          </Empty>
        </View>
      ) : (
        <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
          {gone > 0 && <P muted style={{ marginBottom: 10 }}>{gone} saved listing{gone === 1 ? " is" : "s are"} no longer available.</P>}
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View>
              <View style={{ flexDirection: "row" }}>
                <View style={{ width: LABEL }} />
                {items.map((l) => (
                  <View key={l.id} style={{ width: COL, paddingRight: 12, paddingBottom: 12 }}>
                    <View style={{ marginBottom: 8 }}>
                      <CommodityPhoto category={l.category.slug} seed={l.slug} height={96} radius={10} />
                    </View>
                    <Pressable onPress={() => router.push(`/listing/${l.slug}`)}>
                      <Text style={s.h3} numberOfLines={3}>
                        {l.title}
                      </Text>
                    </Pressable>
                    <Pressable onPress={() => removeFromShortlist(l.slug)} hitSlop={8} style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 6 }}>
                      <Ionicons name="close-circle-outline" size={15} color={colors.muted} />
                      <Text style={s.fine}>Remove</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
              {rows.map((r, i) => (
                <View key={r.label} style={{ flexDirection: "row", paddingVertical: 10, backgroundColor: i % 2 ? "transparent" : colors.panel, borderRadius: 8 }}>
                  <Text style={[s.fine, { width: LABEL, paddingLeft: 8 }]}>{r.label}</Text>
                  {items.map((l) => (
                    <View key={l.id} style={{ width: COL, paddingRight: 12 }}>
                      {r.value(l)}
                    </View>
                  ))}
                </View>
              ))}
              <View style={{ flexDirection: "row", marginTop: 14 }}>
                <View style={{ width: LABEL }} />
                {items.map((l) => (
                  <View key={l.id} style={{ width: COL, paddingRight: 12 }}>
                    <Button title="Quote" small icon="pricetag-outline" onPress={() => router.push({ pathname: "/quote", params: { listing: l.slug, title: l.title, mode: "quote" } })} />
                  </View>
                ))}
              </View>
            </View>
          </ScrollView>
          <P muted style={{ marginTop: 16, fontSize: 12.5 }}>
            The cheapest price is in green. {levelLabel.verified} and {levelLabel.trusted.toLowerCase()} suppliers have been checked by our team.
          </P>
        </ScrollView>
      )}
    </>
  );
}
