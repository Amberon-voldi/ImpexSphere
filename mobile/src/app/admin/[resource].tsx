import * as Linking from "expo-linking";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert, FlatList, RefreshControl, ScrollView, Switch, Text, View } from "react-native";
import { LevelBadge, OfferCard } from "@/components/market";
import { Button, Card, Chip, Empty, ErrorState, Field, Loading, Notice, Row, s, StatusPill, Tag } from "@/components/ui";
import { ADMIN_LISTS, KIND, type AdminResource } from "@/lib/admin";
import { api } from "@/lib/api";
import { ago, inr, qty } from "@/lib/format";
import { invalidate, useApi } from "@/lib/query";
import { colors, mono } from "@/lib/theme";
import type { Level, OfferView } from "@/lib/types";

type Item = any;

/** One admin list (offers, enquiries, suppliers, buying requests, listings, users) with its actions. */
export default function AdminList() {
  const params = useLocalSearchParams<{ resource: string; status?: string }>();
  const resource = (params.resource in ADMIN_LISTS ? params.resource : "offers") as AdminResource;
  const [status, setStatus] = useState<string>(params.status ?? "");
  const path = `/api/m/admin/${resource}${status ? `?status=${status}` : ""}`;
  const { data, error, isLoading, refresh, pulling, refetch } = useApi<{ counts: Record<string, number>; items: Item[] }>(path);
  const [msg, setMsg] = useState<string | null>(null);
  const cfg = ADMIN_LISTS[resource];

  /** Runs an admin change, then reloads this list, the overview and the public data. */
  const act = async (id: string, b: Record<string, string>) => {
    setMsg(null);
    try {
      await api(`/api/m/admin/${resource}/${id}`, { body: b });
      await refetch();
      invalidate("/api/m/admin", "/api/m/listings", "/api/m/home", "/api/m/suppliers", "/api/m/rfqs", "/api/m/threads");
    } catch (e) {
      setMsg((e as Error).message);
    }
  };

  const header = (
    <View style={{ marginBottom: 6 }}>
      {cfg.statuses.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginBottom: 10 }}>
          <Chip label="All" active={!status} onPress={() => setStatus("")} />
          {cfg.statuses.map(([v, l]) => (
            <Chip key={v} label={`${l}${data?.counts[v] !== undefined ? ` · ${data.counts[v]}` : ""}`} active={status === v} onPress={() => setStatus(v)} />
          ))}
        </ScrollView>
      )}
      {msg && <Notice tone="error">{msg}</Notice>}
    </View>
  );

  return (
    <>
      <Stack.Screen options={{ title: cfg.title }} />
      {isLoading ? (
        <Loading />
      ) : error || !data ? (
        <ErrorState error={error} onRetry={refresh} />
      ) : (
        <FlatList
          data={data.items}
          keyExtractor={(x) => x.id}
          style={{ backgroundColor: colors.bg }}
          contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 40 }}
          refreshControl={<RefreshControl refreshing={pulling} onRefresh={refresh} tintColor={colors.gold} />}
          ListHeaderComponent={header}
          ListEmptyComponent={<Empty icon="checkmark-done-outline" title="Nothing here" body={status ? "Nothing with this status." : undefined} />}
          renderItem={({ item }) => {
            if (resource === "offers") return <OfferItem o={item} act={act} />;
            if (resource === "enquiries") return <EnquiryItem e={item} act={act} />;
            if (resource === "suppliers") return <SupplierItem x={item} act={act} />;
            if (resource === "rfqs") return <RfqItem r={item} act={act} />;
            if (resource === "listings") return <ListingItem l={item} act={act} />;
            return <UserItem u={item} act={act} />;
          }}
        />
      )}
    </>
  );
}

type Act = (id: string, b: Record<string, string>) => Promise<void>;

function StatusChips({ options, value, onChange }: { options: readonly (readonly [string, string])[]; value: string; onChange: (v: string) => void }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
      {options.map(([v, l]) => (
        <Chip key={v} label={l} active={value === v} onPress={() => value !== v && onChange(v)} />
      ))}
    </View>
  );
}

function OfferItem({ o, act }: { o: OfferView & { threadId: string | null; subject: string | null }; act: Act }) {
  const [note, setNote] = useState(o.adminNote ?? "");
  const [busy, setBusy] = useState<string | null>(null);
  const run = async (action: string) => {
    setBusy(action);
    await act(o.id, { action, adminNote: note });
    setBusy(null);
  };
  return (
    <View>
      {o.subject && <Text style={[s.fine, { marginBottom: 4, marginLeft: 4 }]}>{o.subject}</Text>}
      <OfferCard offer={{ ...o, adminNote: null }}>
        <Field label="Internal note" value={note} onChangeText={setNote} placeholder="Only the trade desk sees this" style={{ marginTop: 12 }} />
        <Row style={{ flexWrap: "wrap" }}>
          {["submitted", "rejected"].includes(o.status) && <Button title="Share with buyer" small icon="checkmark" loading={busy === "share"} onPress={() => run("share")} />}
          {["submitted", "shared"].includes(o.status) && <Button title="Don't share" small variant="ghost" loading={busy === "reject"} onPress={() => run("reject")} />}
          <Button title="Save note" small variant="ghost" loading={busy === "note"} onPress={() => run("note")} />
          {o.threadId && <Button title="Conversation" small variant="ghost" icon="chatbubble-outline" onPress={() => router.push(`/thread/${o.threadId}`)} />}
        </Row>
      </OfferCard>
    </View>
  );
}

function EnquiryItem({ e, act }: { e: Item; act: Act }) {
  const [note, setNote] = useState<string>(e.adminNote ?? "");
  const [open, setOpen] = useState(false);
  const lines: [string, string | null][] = [
    ["Commodity", e.commodity], ["Quantity", e.quantity], ["Country", e.country], ["Incoterm", e.incoterm], ["Location", e.location],
    ["Capacity", e.capacity], ["Service", e.service], ["Listing", e.listingTitle], ["Supplier", e.supplierName], ["Buying request", e.rfqRef],
  ];
  return (
    <Card onPress={() => setOpen(!open)}>
      <Row style={{ justifyContent: "space-between" }}>
        <Text style={s.fine}>
          {KIND[e.kind] ?? e.kind} · {ago(e.createdAt)}
        </Text>
        <StatusPill status={e.status} />
      </Row>
      <Text style={[s.h3, { marginTop: 4 }]}>{e.company}</Text>
      <Text style={s.fine}>
        {e.name} · {e.email}
        {e.phone ? ` · ${e.phone}` : ""}
      </Text>
      {e.message ? (
        <Text style={[s.p, { fontSize: 14, marginTop: 6 }]} numberOfLines={open ? undefined : 2}>
          {e.message}
        </Text>
      ) : null}
      {open && (
        <View style={{ marginTop: 8 }}>
          {lines
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <Text key={k} style={s.fine}>
                {k}: <Text style={{ color: colors.ink2 }}>{v}</Text>
              </Text>
            ))}
          <StatusChips options={ADMIN_LISTS.enquiries.statuses} value={e.status} onChange={(v) => act(e.id, { status: v })} />
          <Field label="Internal note" value={note} onChangeText={setNote} multiline style={{ marginTop: 12 }} />
          <Row style={{ flexWrap: "wrap" }}>
            <Button title="Save note" small variant="ghost" onPress={() => act(e.id, { adminNote: note })} />
            <Button title="Email" small variant="ghost" icon="mail-outline" onPress={() => Linking.openURL(`mailto:${e.email}`)} />
            {e.phone && <Button title="Call" small variant="ghost" icon="call-outline" onPress={() => Linking.openURL(`tel:${String(e.phone).replace(/[^+\d]/g, "")}`)} />}
            {e.threadId && <Button title="Conversation" small variant="ghost" icon="chatbubble-outline" onPress={() => router.push(`/thread/${e.threadId}`)} />}
          </Row>
        </View>
      )}
    </Card>
  );
}

function SupplierItem({ x, act }: { x: Item; act: Act }) {
  const [open, setOpen] = useState(x.status === "pending");
  return (
    <Card onPress={() => setOpen(!open)}>
      <Row style={{ justifyContent: "space-between" }}>
        <Text style={[s.h3, { flex: 1 }]} numberOfLines={1}>
          {x.name}
        </Text>
        <StatusPill status={x.status} />
      </Row>
      <Text style={s.fine}>
        {x.city}, {x.state} · {x.listings} listing{x.listings === 1 ? "" : "s"} · joined {ago(x.createdAt)}
      </Text>
      <Row style={{ marginTop: 6 }}>
        <LevelBadge level={x.level as Level} />
        {x.isSample && <Tag>Sample</Tag>}
      </Row>
      {open && (
        <View style={{ marginTop: 6 }}>
          {x.about ? <Text style={[s.p, { fontSize: 14 }]}>{x.about}</Text> : null}
          {(x.accounts as string[]).length > 0 && <Text style={[s.fine, { marginTop: 6 }]}>Accounts: {(x.accounts as string[]).join(", ")}</Text>}
          {x.contactEmail && <Text style={s.fine}>Contact: {x.contactEmail}</Text>}
          <Text style={[s.label, { marginTop: 12, marginBottom: 0 }]}>Status</Text>
          <StatusChips
            options={ADMIN_LISTS.suppliers.statuses}
            value={x.status}
            onChange={(v) =>
              v === "suspended"
                ? Alert.alert(`Suspend ${x.name}?`, "Their listings disappear from the marketplace.", [
                    { text: "Cancel", style: "cancel" },
                    { text: "Suspend", style: "destructive", onPress: () => act(x.id, { status: v }) },
                  ])
                : act(x.id, { status: v })
            }
          />
          <Text style={[s.label, { marginTop: 12, marginBottom: 0 }]}>Verification</Text>
          <StatusChips
            options={[["listed", "Listed"], ["verified", "Verified"], ["trusted", "Trusted partner"]]}
            value={x.level}
            onChange={(v) => act(x.id, { level: v })}
          />
          <Row style={{ marginTop: 12, flexWrap: "wrap" }}>
            {x.status === "approved" && <Button title="Public profile" small variant="ghost" onPress={() => router.push(`/supplier/${x.slug}`)} />}
          </Row>
        </View>
      )}
    </Card>
  );
}

function RfqItem({ r, act }: { r: Item; act: Act }) {
  const [open, setOpen] = useState(r.status === "pending");
  return (
    <Card onPress={() => setOpen(!open)}>
      <Row style={{ justifyContent: "space-between" }}>
        <Text style={[s.fine, mono]}>{r.ref}</Text>
        <StatusPill status={r.status === "pending" ? "in_review" : r.status} />
      </Row>
      <Text style={[s.h3, { marginTop: 4 }]}>{r.commodity}</Text>
      <Text style={s.fine}>
        {r.quantity} → {r.destination}
        {r.incoterm ? ` · ${r.incoterm}` : ""}
        {r.targetPrice ? ` · target ${r.targetPrice}` : ""}
      </Text>
      <Text style={s.fine}>
        {r.buyerCompany} · {r.buyerName} · {ago(r.createdAt)}
        {r.offers ? ` · ${r.offers} supplier response${r.offers === 1 ? "" : "s"}` : ""}
      </Text>
      {open && (
        <View style={{ marginTop: 6 }}>
          {r.specs ? <Text style={[s.p, { fontSize: 14 }]}>{r.specs}</Text> : null}
          {r.deliveryBy ? <Text style={s.fine}>Needed by {r.deliveryBy}</Text> : null}
          <StatusChips options={ADMIN_LISTS.rfqs.statuses} value={r.status} onChange={(v) => act(r.id, { status: v })} />
          <Row style={{ marginTop: 12, flexWrap: "wrap" }}>
            <Button title="Email buyer" small variant="ghost" icon="mail-outline" onPress={() => Linking.openURL(`mailto:${r.buyerEmail}`)} />
            {r.status === "open" && <Button title="Public page" small variant="ghost" onPress={() => router.push(`/rfq/${r.ref}`)} />}
          </Row>
        </View>
      )}
    </Card>
  );
}

function ListingItem({ l, act }: { l: Item; act: Act }) {
  return (
    <Card>
      <Row style={{ justifyContent: "space-between" }}>
        <Text style={[s.h3, { flex: 1 }]} numberOfLines={1}>
          {l.title}
        </Text>
        <StatusPill status={l.status} />
      </Row>
      <Text style={s.fine}>
        {l.supplier.name}
        {l.supplier.status !== "approved" ? ` (${l.supplier.status})` : ""} · {l.category.name}
      </Text>
      <Row style={{ marginTop: 4 }} gap={12}>
        <Text style={[{ color: colors.ink, fontWeight: "700" }, mono]}>{inr(l.price)}/kg</Text>
        <Text style={s.fine}>Stock {qty(l.stockKg)}</Text>
        <Text style={s.fine}>{l.views} views</Text>
      </Row>
      <StatusChips options={ADMIN_LISTS.listings.statuses} value={l.status} onChange={(v) => act(l.id, { status: v })} />
      <Row style={{ marginTop: 10, justifyContent: "space-between" }}>
        <Row gap={10}>
          <Switch value={l.featured} onValueChange={(v) => act(l.id, { featured: v ? "1" : "0" })} trackColor={{ true: colors.gold }} />
          <Text style={{ color: colors.ink2 }}>Featured</Text>
        </Row>
        {l.status === "active" && l.supplier.status === "approved" && <Button title="View" small variant="ghost" onPress={() => router.push(`/listing/${l.slug}`)} />}
      </Row>
    </Card>
  );
}

function UserItem({ u, act }: { u: Item; act: Act }) {
  return (
    <Card>
      <Row style={{ justifyContent: "space-between" }}>
        <Text style={[s.h3, { flex: 1 }]} numberOfLines={1}>
          {u.name}
        </Text>
        {u.disabled ? <Tag tone="down">Disabled</Tag> : u.emailVerifiedAt ? <Tag tone="up">Confirmed</Tag> : <Tag>Unconfirmed</Tag>}
      </Row>
      <Text style={s.fine}>
        {u.email}
        {u.supplier ? ` · ${u.supplier}` : ""}
      </Text>
      <Text style={s.fine}>
        Joined {ago(u.createdAt)}
        {u.lastLoginAt ? ` · last sign-in ${ago(u.lastLoginAt)}` : ""}
      </Text>
      {u.me ? (
        <Text style={[s.fine, { marginTop: 8, color: colors.gold }]}>This is you.</Text>
      ) : (
        <>
          <StatusChips options={[["buyer", "Buyer"], ["supplier", "Supplier"], ["admin", "Admin"]]} value={u.role} onChange={(v) => act(u.id, { role: v })} />
          <Row style={{ marginTop: 10 }} gap={10}>
            <Switch
              value={!u.disabled}
              onValueChange={(on) =>
                on
                  ? act(u.id, { disabled: "0" })
                  : Alert.alert(`Disable ${u.email}?`, "They're signed out everywhere and can't sign in.", [
                      { text: "Cancel", style: "cancel" },
                      { text: "Disable", style: "destructive", onPress: () => act(u.id, { disabled: "1" }) },
                    ])
              }
              trackColor={{ true: colors.up }}
            />
            <Text style={{ color: colors.ink2 }}>Can sign in</Text>
          </Row>
        </>
      )}
    </Card>
  );
}
