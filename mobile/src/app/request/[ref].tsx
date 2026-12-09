import { router, Stack, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import { OfferActions } from "@/components/OfferActions";
import { OfferCard } from "@/components/market";
import { Button, Card, Empty, ErrorState, H1, KV, Loading, Notice, P, Row, s, Screen, SectionHeader, StatusPill, Tag } from "@/components/ui";
import { ago } from "@/lib/format";
import { useApi } from "@/lib/query";
import type { OfferView } from "@/lib/types";

type Data = {
  rfq: {
    ref: string;
    commodity: string;
    specs: string | null;
    quantity: string;
    destination: string;
    incoterm: string | null;
    targetPrice: string | null;
    deliveryBy: string | null;
    status: string;
    createdAt: string;
    category: string | null;
  };
  offers: OfferView[];
};

/** A buyer's own request with the offers the trade desk has shared, cheapest first. */
export default function RequestScreen() {
  const { ref } = useLocalSearchParams<{ ref: string }>();
  const { data, error, isLoading, refresh, pulling } = useApi<Data>(`/api/m/account/requests/${ref}`);
  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorState error={error} onRetry={refresh} />;
  const r = data.rfq;
  const live = data.offers.filter((o) => o.status === "shared" && !(o.validUntil && new Date(o.validUntil) < new Date()));
  const bestId = data.offers.length > 1 ? live[0]?.id : undefined;
  const accepted = data.offers.find((o) => o.status === "accepted");

  return (
    <Screen onRefresh={refresh} refreshing={pulling}>
      <Stack.Screen options={{ title: r.ref }} />
      <Row style={{ flexWrap: "wrap" }} gap={6}>
        <StatusPill status={r.status === "pending" ? "in_review" : r.status} />
        {r.category && <Tag>{r.category}</Tag>}
        <Tag>Posted {ago(r.createdAt)}</Tag>
      </Row>
      <H1 style={{ marginTop: 10 }}>{r.commodity}</H1>
      <Card style={{ marginTop: 14, paddingVertical: 6 }}>
        <KV k="Quantity" v={r.quantity} />
        <KV k="Destination" v={r.destination} />
        <KV k="Incoterm" v={r.incoterm} />
        <KV k="Target price" v={r.targetPrice} />
        <KV k="Needed by" v={r.deliveryBy} />
      </Card>
      {r.specs ? <P muted style={{ marginTop: 10 }}>{r.specs}</P> : null}

      {r.status === "pending" && (
        <View style={{ marginTop: 14 }}>
          <Notice tone="info">In review: our trade desk is checking your request before matching it with suppliers.</Notice>
        </View>
      )}
      {accepted && (
        <View style={{ marginTop: 14 }}>
          <Notice tone="ok">You accepted {accepted.supplierName}&apos;s offer. The trade desk will send the proforma invoice and payment details.</Notice>
        </View>
      )}

      <SectionHeader title={`Offers${data.offers.length ? ` (${data.offers.length})` : ""}`} />
      {data.offers.length > 1 && <Text style={[s.fine, { marginBottom: 10 }]}>Sorted by price, converted to US$ per tonne.</Text>}
      {data.offers.length ? (
        <View style={{ gap: 12 }}>
          {data.offers.map((o) => (
            <OfferCard key={o.id} offer={o} best={o.id === bestId}>
              <OfferActions offer={o} />
              {o.threadId && <Button title="Message supplier" variant="ghost" icon="chatbubble-outline" small style={{ marginTop: 12, alignSelf: "flex-start" }} onPress={() => router.push(`/thread/${o.threadId}`)} />}
            </OfferCard>
          ))}
        </View>
      ) : (
        <Empty icon="hourglass-outline" title="No offers yet" body="Offers appear here once suppliers respond and our trade desk has reviewed them." />
      )}
    </Screen>
  );
}
