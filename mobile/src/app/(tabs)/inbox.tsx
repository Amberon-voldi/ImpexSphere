import { router } from "expo-router";
import { FlatList, RefreshControl, Text, View } from "react-native";
import { SignInPrompt } from "@/components/SignInPrompt";
import { Card, Empty, ErrorState, Loading, Row, s, StatusPill } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { ago } from "@/lib/format";
import { useApi } from "@/lib/query";
import { colors } from "@/lib/theme";
import type { ThreadSummary } from "@/lib/types";

export default function InboxScreen() {
  const { user } = useAuth();
  const { data, error, isLoading, refresh, pulling } = useApi<{ threads: ThreadSummary[]; unread: number }>(user ? "/api/m/threads" : null, {
    refetchInterval: 20_000,
  });
  if (!user) return <SignInPrompt icon="chatbubbles-outline" title="Your conversations" body="Sign in to message suppliers and the ImpexSphere trade desk about quotes and offers." />;
  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorState error={error} onRetry={refresh} />;

  return (
    <FlatList
      data={data.threads}
      keyExtractor={(t) => t.id}
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 40 }}
      refreshControl={<RefreshControl refreshing={pulling} onRefresh={refresh} tintColor={colors.gold} />}
      ListEmptyComponent={
        <Empty
          icon="chatbubbles-outline"
          title="No conversations yet"
          body="When you request a quote or a sample, or a supplier sends an offer, the conversation appears here."
        />
      }
      renderItem={({ item: t }) => (
        <Card onPress={() => router.push(`/thread/${t.id}`)} style={t.unread ? { borderColor: colors.gold + "66" } : undefined}>
          <Row style={{ justifyContent: "space-between" }}>
            <Text style={[s.h3, { flex: 1 }]} numberOfLines={1}>
              {t.subject}
            </Text>
            <Text style={s.fine}>{ago(t.lastMessageAt)}</Text>
          </Row>
          <Row style={{ marginTop: 4 }}>
            {t.supplierName && t.as !== "supplier" && <Text style={{ color: colors.ink2, fontSize: 13 }}>{t.supplierName}</Text>}
            {t.offerStatus && <StatusPill status={t.offerStatus} />}
          </Row>
          <Row style={{ marginTop: 6, justifyContent: "space-between" }}>
            <Text style={[s.fine, { flex: 1, color: t.unread ? colors.ink : colors.muted }]} numberOfLines={2}>
              {t.preview ?? ""}
            </Text>
            {t.unread > 0 && (
              <View style={{ backgroundColor: colors.gold, borderRadius: 999, minWidth: 22, paddingHorizontal: 6, paddingVertical: 2, alignItems: "center" }}>
                <Text style={{ color: colors.onGold, fontWeight: "700", fontSize: 12 }}>{t.unread}</Text>
              </View>
            )}
          </Row>
        </Card>
      )}
    />
  );
}
