import { router, Stack, useLocalSearchParams } from "expo-router";
import { Text } from "react-native";
import { Button, Card, ErrorState, H1, KV, Loading, Notice, P, Row, s, Screen, StatusPill, Tag } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { ago, shortDate } from "@/lib/format";
import { useApi } from "@/lib/query";
import { mono } from "@/lib/theme";
import type { OfferStatus, PublicRfq } from "@/lib/types";

type Data = { rfq: PublicRfq; myOffer: { id: string; ref: string; status: OfferStatus; threadId: string | null } | null };

export default function RfqScreen() {
  const { ref } = useLocalSearchParams<{ ref: string }>();
  const { user } = useAuth();
  const { data, error, isLoading, refresh, pulling } = useApi<Data>(`/api/m/rfqs/${ref}`);
  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorState error={error} onRetry={refresh} />;
  const r = data.rfq;
  return (
    <Screen onRefresh={refresh} refreshing={pulling}>
      <Stack.Screen options={{ title: r.ref }} />
      <Row style={{ flexWrap: "wrap" }} gap={6}>
        <StatusPill status="open" />
        {r.category && <Tag>{r.category.name}</Tag>}
        {r.isSample && <Tag>Sample</Tag>}
        <Tag>Posted {ago(r.createdAt)}</Tag>
      </Row>
      <H1 style={{ marginTop: 10 }}>{r.commodity}</H1>
      <Card style={{ marginTop: 16, paddingVertical: 6 }}>
        <KV k="Quantity" v={r.quantity} />
        <KV k="Destination" v={r.destination} />
        <KV k="Incoterm" v={r.incoterm} />
        <KV k="Target price" v={r.targetPrice} />
        <KV k="Delivery by" v={r.deliveryBy && !isNaN(Date.parse(r.deliveryBy)) ? shortDate(r.deliveryBy) : r.deliveryBy} />
      </Card>
      {r.specs ? (
        <Card style={{ marginTop: 12 }}>
          <Text style={[s.fine, { marginBottom: 6 }]}>Specifications</Text>
          <P>{r.specs}</P>
        </Card>
      ) : null}

      <Card style={{ marginTop: 20 }}>
        {data.myOffer ? (
          <>
            <Row style={{ justifyContent: "space-between" }}>
              <Text style={s.h3}>Your offer</Text>
              <StatusPill status={data.myOffer.status} />
            </Row>
            <Text style={[s.fine, mono]}>{data.myOffer.ref}</Text>
            {data.myOffer.threadId && <Button title="Open conversation" variant="ghost" style={{ marginTop: 12 }} onPress={() => router.push(`/thread/${data.myOffer!.threadId}`)} />}
          </>
        ) : user?.supplier ? (
          <>
            <Text style={s.h3}>Can you supply this?</Text>
            <P muted style={{ marginTop: 4 }}>Send a priced offer. Our trade desk reviews it before sharing it with the buyer.</P>
            {user.supplier.status === "pending" && <Notice tone="info">Your company is still being reviewed, but you can already send offers.</Notice>}
            <Button title="Send an offer" icon="paper-plane-outline" style={{ marginTop: 12 }} onPress={() => router.push({ pathname: "/offer", params: { rfq: r.ref, title: `${r.ref} · ${r.commodity}` } })} />
          </>
        ) : (
          <>
            <Text style={s.h3}>Are you a supplier?</Text>
            <P muted style={{ marginTop: 4 }}>Sign in with a supplier account to send a priced offer, or send your details and our trade desk will follow up.</P>
            <Row style={{ marginTop: 12, flexWrap: "wrap" }}>
              {!user && <Button title="Sign in" onPress={() => router.push("/login")} />}
              <Button title="Send your details" variant="ghost" icon="paper-plane-outline" onPress={() => router.push({ pathname: "/rfq/respond", params: { ref: r.ref, title: `${r.ref} · ${r.commodity}` } })} />
            </Row>
          </>
        )}
      </Card>
    </Screen>
  );
}
