import { router, Stack } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { RfqCard } from "@/components/market";
import { Button, Card, Choice, Empty, ErrorState, H1, Loading, Notice, P, Row, s, Screen, SectionHeader, StatusPill, Tag } from "@/components/ui";
import { api } from "@/lib/api";
import { ago, inr, qty } from "@/lib/format";
import { useApi } from "@/lib/query";
import { colors, mono } from "@/lib/theme";
import type { Dashboard } from "@/lib/types";

const TABS = [
  { value: "listings", label: "Listings" },
  { value: "analytics", label: "Analytics" },
  { value: "quotes", label: "Quote requests" },
  { value: "rfqs", label: "Buying requests" },
  { value: "offers", label: "Offers" },
] as const;
type Tab = (typeof TABS)[number]["value"];

export default function DashboardScreen() {
  const { data, error, isLoading, refresh, pulling } = useApi<Dashboard>("/api/m/dashboard");
  const [tab, setTab] = useState<Tab>("listings");
  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorState error={error} onRetry={refresh} />;
  const { company, stats } = data;

  const openQuote = async (q: Dashboard["quotes"][number]) => {
    if (q.threadId) return router.push(`/thread/${q.threadId}`);
    const r = await api<{ threadId: string }>(`/api/m/quotes/${q.id}/thread`, { method: "POST" }).catch(() => null);
    if (r) router.push(`/thread/${r.threadId}`);
  };

  return (
    <Screen onRefresh={refresh} refreshing={pulling}>
      <Stack.Screen options={{ title: "Supplier dashboard" }} />
      <Row style={{ justifyContent: "space-between" }}>
        <H1 style={{ flex: 1, fontSize: 24 }}>{company?.name}</H1>
        {company && <StatusPill status={company.status} />}
      </Row>
      {company && <P muted>{company.city}, {company.state}</P>}
      <Row style={{ marginTop: 12, flexWrap: "wrap" }}>
        <Button title="New listing" icon="add" small onPress={() => router.push("/dashboard/editor")} />
        <Button title="Company profile" icon="business-outline" variant="ghost" small onPress={() => router.push("/dashboard/company")} />
        {company?.status === "approved" && <Button title="Public profile" variant="ghost" small onPress={() => router.push(`/supplier/${company.slug}`)} />}
      </Row>
      {company?.status === "pending" && (
        <View style={{ marginTop: 12 }}>
          <Notice tone="info">Your company is being reviewed. Your listings go live on the marketplace once it&apos;s approved.</Notice>
        </View>
      )}
      {company?.status === "suspended" && (
        <View style={{ marginTop: 12 }}>
          <Notice tone="error">Your company is suspended, so your listings are hidden. Contact the trade desk for help.</Notice>
        </View>
      )}

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
        {[
          { k: "Active listings", v: `${stats.active}/${stats.total}` },
          { k: "Listing views", v: stats.views.toLocaleString("en-IN") },
          { k: "Stock live", v: qty(stats.stock) },
          { k: "Quotes (30 d)", v: String(stats.quotes30) },
        ].map((x) => (
          <Card key={x.k} style={{ flexBasis: "47%", flexGrow: 1, padding: 14 }}>
            <Text style={[{ color: colors.gold, fontSize: 20, fontWeight: "700" }, mono]}>{x.v}</Text>
            <Text style={s.fine}>{x.k}</Text>
          </Card>
        ))}
      </View>
      {stats.stale > 0 && (
        <View style={{ marginTop: 12 }}>
          <Notice tone="info">
            {stats.stale} active listing{stats.stale === 1 ? " hasn't" : "s haven't"} been updated in two weeks. Fresh prices rank higher.
          </Notice>
        </View>
      )}

      <View style={{ marginTop: 18 }}>
        <Choice options={TABS} value={tab} onChange={setTab} />
      </View>

      {tab === "listings" && (
        <View style={{ gap: 10 }}>
          {data.listings.length ? (
            data.listings.map((l) => (
              <Card key={l.id}>
                <Row style={{ justifyContent: "space-between" }}>
                  <Text style={[s.h3, { flex: 1 }]} numberOfLines={1}>
                    {l.title}
                  </Text>
                  <StatusPill status={l.status} />
                </Row>
                <Row style={{ marginTop: 6, flexWrap: "wrap" }} gap={12}>
                  <Text style={[{ color: colors.ink, fontWeight: "700" }, mono]}>{inr(l.price)}/kg</Text>
                  <Text style={s.fine}>Stock {qty(l.stockKg)}</Text>
                  <Text style={s.fine}>{l.views} views</Text>
                  <Text style={s.fine}>{l.quotes} quotes</Text>
                </Row>
                <Text style={[s.fine, { marginTop: 4 }]}>Updated {ago(l.updatedAt)}</Text>
                <Row style={{ marginTop: 10, flexWrap: "wrap" }}>
                  <Button
                    title="Price & stock"
                    small
                    icon="flash-outline"
                    onPress={() =>
                      router.push({ pathname: "/dashboard/listing/[id]", params: { id: l.id, title: l.title, price: String(l.price), stock: String(l.stockKg), status: l.status } })
                    }
                  />
                  <Button title="Edit" small variant="ghost" icon="create-outline" onPress={() => router.push({ pathname: "/dashboard/editor", params: { id: l.id } })} />
                  {l.status === "active" && company?.status === "approved" && (
                    <Button title="View" small variant="ghost" onPress={() => router.push(`/listing/${l.slug}`)} />
                  )}
                </Row>
              </Card>
            ))
          ) : (
            <Empty icon="pricetags-outline" title="No listings yet" body="Add your first listing: commodity, price, stock and specifications.">
              <Button title="New listing" icon="add" style={{ marginTop: 14 }} onPress={() => router.push("/dashboard/editor")} />
            </Empty>
          )}
        </View>
      )}

      {tab === "analytics" && <Analytics data={data.analytics} />}

      {tab === "quotes" && (
        <View style={{ gap: 10 }}>
          {data.quotes.length ? (
            data.quotes.map((q) => (
              <Card key={q.id} onPress={() => openQuote(q)}>
                <Row style={{ justifyContent: "space-between" }}>
                  <Text style={[s.h3, { flex: 1 }]} numberOfLines={1}>
                    {q.service === "sample" ? "Sample · " : ""}
                    {q.listing.title}
                  </Text>
                  <Text style={s.fine}>{ago(q.createdAt)}</Text>
                </Row>
                <Text style={s.fine}>
                  {[q.quantity, q.country, q.incoterm].filter(Boolean).join(" · ")}
                </Text>
                {q.message ? (
                  <Text style={[s.p, { fontSize: 14, marginTop: 6 }]} numberOfLines={2}>
                    {q.message}
                  </Text>
                ) : null}
                <Row style={{ marginTop: 8 }}>{q.quotes > 0 ? <Tag tone="gold">{q.quotes} quote{q.quotes === 1 ? "" : "s"} sent</Tag> : <Tag tone="info">Awaiting your quote</Tag>}</Row>
              </Card>
            ))
          ) : (
            <Empty icon="mail-open-outline" title="No quote requests yet" body="Buyers' quote and sample requests on your listings appear here." />
          )}
        </View>
      )}

      {tab === "rfqs" && (
        <View style={{ gap: 10 }}>
          {data.rfqs.length ? (
            data.rfqs.map((r) => (
              <View key={r.id}>
                <RfqCard rfq={{ ...r, category: r.category ? { slug: "", ...r.category } : null }} />
                <Row style={{ marginTop: -4, marginLeft: 12, gap: 6 }}>
                  {r.match && <Tag tone="gold">Matches your listings</Tag>}
                  {r.offer && <StatusPill status={r.offer.status} />}
                </Row>
              </View>
            ))
          ) : (
            <Empty icon="document-text-outline" title="No open buying requests" body="Check back soon." />
          )}
        </View>
      )}

      {tab === "offers" && (
        <View style={{ gap: 10 }}>
          {data.offers.length ? (
            data.offers.map((o) => (
              <Card key={o.id} onPress={o.threadId ? () => router.push(`/thread/${o.threadId}`) : undefined}>
                <Row style={{ justifyContent: "space-between" }}>
                  <Text style={[s.fine, mono]}>{o.ref}</Text>
                  <StatusPill status={o.status} />
                </Row>
                <Text style={[s.h3, { marginTop: 4 }]} numberOfLines={1}>
                  {o.on}
                </Text>
                <Text style={[s.fine, { marginTop: 4 }]} numberOfLines={3}>
                  {o.summary}
                </Text>
                <Text style={[s.fine, { marginTop: 4 }]}>{ago(o.createdAt)}</Text>
              </Card>
            ))
          ) : (
            <Empty icon="paper-plane-outline" title="No offers sent yet" body="Send offers on buying requests or in reply to quote requests." />
          )}
        </View>
      )}
    </Screen>
  );
}

/** Listing views per day (30 days) and the best-performing listings. */
function Analytics({ data }: { data: Dashboard["analytics"] }) {
  const max = Math.max(1, ...data.daily.map((d) => d.views));
  const total = data.daily.reduce((a, d) => a + d.views, 0);
  return (
    <View>
      <Card>
        <Row style={{ justifyContent: "space-between", marginBottom: 12 }}>
          <Text style={s.h3}>Views, last 30 days</Text>
          <Text style={[{ color: colors.gold, fontWeight: "700" }, mono]}>{total.toLocaleString("en-IN")}</Text>
        </Row>
        <View style={{ flexDirection: "row", alignItems: "flex-end", height: 120, gap: 2 }} accessibilityLabel={`${total} views in the last 30 days`}>
          {data.daily.map((d) => (
            <View key={d.d} style={{ flex: 1, height: Math.max(2, (d.views / max) * 120), backgroundColor: d.views ? colors.gold : colors.line2, borderRadius: 2, opacity: d.views ? 0.9 : 1 }} />
          ))}
        </View>
        <Row style={{ justifyContent: "space-between", marginTop: 6 }}>
          <Text style={s.fine}>{data.daily[0]?.d.slice(5)}</Text>
          <Text style={s.fine}>Today</Text>
        </Row>
      </Card>
      <SectionHeader title="By listing (30 days)" />
      {data.perListing.length ? (
        <View style={{ gap: 8 }}>
          {data.perListing.map((l) => (
            <Card key={l.id} style={{ padding: 14 }}>
              <Text style={s.h3} numberOfLines={1}>
                {l.title}
              </Text>
              <Row style={{ marginTop: 6 }} gap={16}>
                <Text style={s.fine}>{l.views30} views</Text>
                <Text style={s.fine}>{l.quotes30} quotes</Text>
                <Text style={s.fine}>{l.samples30} samples</Text>
              </Row>
            </Card>
          ))}
        </View>
      ) : (
        <Empty icon="stats-chart-outline" title="No data yet" body="Views appear here once buyers open your listings." />
      )}
    </View>
  );
}
