import { Stack, useLocalSearchParams } from "expo-router";
import { View } from "react-native";
import { LevelBadge, ListingCard } from "@/components/market";
import { Card, ErrorState, H1, KV, Loading, P, Row, Screen, SectionHeader, Tag } from "@/components/ui";
import { useApi } from "@/lib/query";
import type { CardListing, Level } from "@/lib/types";

type Data = {
  supplier: {
    slug: string;
    name: string;
    city: string;
    state: string;
    about: string;
    level: Level;
    sinceYear: number | null;
    rating: number | null;
    responseHours: number | null;
    completedTrades: number;
    capabilities: string[];
    certifications: string[];
    isSample: boolean;
  };
  listings: CardListing[];
};

export default function SupplierScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data, error, isLoading, refresh, pulling } = useApi<Data>(`/api/m/suppliers/${slug}`);
  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorState error={error} onRetry={refresh} />;
  const x = data.supplier;
  return (
    <Screen onRefresh={refresh} refreshing={pulling}>
      <Stack.Screen options={{ title: "Supplier" }} />
      <LevelBadge level={x.level} />
      <H1 style={{ marginTop: 6 }}>{x.name}</H1>
      <P muted>
        {x.city}, {x.state}
      </P>
      {x.about ? <P style={{ marginTop: 12 }}>{x.about}</P> : null}
      <Card style={{ marginTop: 16, paddingVertical: 6 }}>
        <KV k="Operating since" v={x.sinceYear ? String(x.sinceYear) : null} />
        <KV k="Rating" v={x.rating !== null ? `★ ${x.rating.toFixed(1)}` : null} />
        <KV k="Typical reply" v={x.responseHours !== null ? `~${x.responseHours} hours` : null} />
        <KV k="Completed trades" v={String(x.completedTrades)} />
      </Card>
      {(x.certifications.length > 0 || x.capabilities.length > 0) && (
        <Row style={{ flexWrap: "wrap", marginTop: 12 }} gap={6}>
          {x.certifications.map((c) => (
            <Tag key={c} tone="up">
              {c}
            </Tag>
          ))}
          {x.capabilities.map((c) => (
            <Tag key={c}>{c}</Tag>
          ))}
          {x.isSample && <Tag>Sample data</Tag>}
        </Row>
      )}
      <SectionHeader title={`Live offers (${data.listings.length})`} />
      <View style={{ gap: 12 }}>
        {data.listings.map((l) => (
          <ListingCard key={l.id} item={l} />
        ))}
      </View>
    </Screen>
  );
}
