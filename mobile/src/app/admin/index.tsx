import { router, Stack } from "expo-router";
import { Text, View } from "react-native";
import { Card, ErrorState, Ionicons, type IconName, Loading, Row, s, Screen, SectionHeader, StatusPill } from "@/components/ui";
import { KIND } from "@/lib/admin";
import { ago } from "@/lib/format";
import { useApi } from "@/lib/query";
import { colors, mono } from "@/lib/theme";

type Overview = {
  counts: {
    users: number; usersWeek: number; suppliers: number; suppliersPending: number; listingsActive: number;
    rfqsOpen: number; rfqsPending: number; enquiriesNew: number; enquiriesWeek: number; offersToReview: number;
  };
  recent: { id: string; kind: string; company: string; commodity: string | null; status: string; createdAt: string }[];
  pendingSuppliers: { id: string; name: string; city: string; createdAt: string }[];
  pendingRfqs: { id: string; ref: string; commodity: string; company: string; createdAt: string }[];
};

/** The trade desk's console: what needs attention, and the lists behind it. */
export default function AdminHome() {
  const { data, error, isLoading, refresh, pulling } = useApi<Overview>("/api/m/admin", { refetchInterval: 60_000 });
  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorState error={error} onRetry={refresh} />;
  const c = data.counts;
  const tiles: { label: string; value: number; sub?: string; icon: IconName; to: string; status?: string; hot?: boolean }[] = [
    { label: "Offers to review", value: c.offersToReview, icon: "pricetags-outline", to: "offers", status: "submitted", hot: c.offersToReview > 0 },
    { label: "New enquiries", value: c.enquiriesNew, sub: `${c.enquiriesWeek} this week`, icon: "mail-unread-outline", to: "enquiries", status: "new", hot: c.enquiriesNew > 0 },
    { label: "Suppliers pending", value: c.suppliersPending, sub: `${c.suppliers} in total`, icon: "business-outline", to: "suppliers", status: "pending", hot: c.suppliersPending > 0 },
    { label: "Requests to review", value: c.rfqsPending, sub: `${c.rfqsOpen} open`, icon: "document-text-outline", to: "rfqs", status: "pending", hot: c.rfqsPending > 0 },
    { label: "Active listings", value: c.listingsActive, icon: "storefront-outline", to: "listings" },
    { label: "Users", value: c.users, sub: `${c.usersWeek} new this week`, icon: "people-outline", to: "users" },
  ];
  const open = (to: string, status?: string) => router.push({ pathname: "/admin/[resource]", params: { resource: to, ...(status && { status }) } });

  return (
    <Screen onRefresh={refresh} refreshing={pulling}>
      <Stack.Screen options={{ title: "Trade desk" }} />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {tiles.map((t) => (
          <Card key={t.label} onPress={() => open(t.to, t.status)} style={{ flexBasis: "47%", flexGrow: 1, padding: 14, borderColor: t.hot ? colors.gold + "77" : colors.line }}>
            <Row style={{ justifyContent: "space-between" }}>
              <Text style={[{ color: t.hot ? colors.gold : colors.ink, fontSize: 24, fontWeight: "700" }, mono]}>{t.value}</Text>
              <Ionicons name={t.icon} size={20} color={t.hot ? colors.gold : colors.muted} />
            </Row>
            <Text style={[s.p, { fontSize: 14, color: colors.ink }]}>{t.label}</Text>
            {t.sub && <Text style={s.fine}>{t.sub}</Text>}
          </Card>
        ))}
      </View>

      {data.pendingSuppliers.length > 0 && (
        <>
          <SectionHeader title="Suppliers waiting" action="All" onAction={() => open("suppliers", "pending")} />
          <View style={{ gap: 8 }}>
            {data.pendingSuppliers.map((x) => (
              <Card key={x.id} onPress={() => open("suppliers", "pending")} style={{ padding: 14 }}>
                <Text style={s.h3}>{x.name}</Text>
                <Text style={s.fine}>
                  {x.city} · signed up {ago(x.createdAt)}
                </Text>
              </Card>
            ))}
          </View>
        </>
      )}

      {data.pendingRfqs.length > 0 && (
        <>
          <SectionHeader title="Buying requests to review" action="All" onAction={() => open("rfqs", "pending")} />
          <View style={{ gap: 8 }}>
            {data.pendingRfqs.map((r) => (
              <Card key={r.id} onPress={() => open("rfqs", "pending")} style={{ padding: 14 }}>
                <Text style={s.h3}>{r.commodity}</Text>
                <Text style={s.fine}>
                  {r.ref} · {r.company} · {ago(r.createdAt)}
                </Text>
              </Card>
            ))}
          </View>
        </>
      )}

      <SectionHeader title="Latest enquiries" action="All" onAction={() => open("enquiries")} />
      <View style={{ gap: 8 }}>
        {data.recent.map((e) => (
          <Card key={e.id} onPress={() => open("enquiries")} style={{ padding: 14 }}>
            <Row style={{ justifyContent: "space-between" }}>
              <Text style={s.fine}>{KIND[e.kind] ?? e.kind}</Text>
              <StatusPill status={e.status} />
            </Row>
            <Text style={[s.h3, { marginTop: 4 }]}>{e.company}</Text>
            <Text style={s.fine}>
              {e.commodity ?? ""} · {ago(e.createdAt)}
            </Text>
          </Card>
        ))}
      </View>
    </Screen>
  );
}
