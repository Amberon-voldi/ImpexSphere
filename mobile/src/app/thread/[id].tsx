import { router, Stack, useLocalSearchParams } from "expo-router";
import { useHeaderHeight } from "expo-router/react-navigation";
import { useEffect, useRef, useState } from "react";
import { Alert, FlatList, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { OfferActions } from "@/components/OfferActions";
import { OfferCard } from "@/components/market";
import { Button, Card, ErrorState, Ionicons, KV, Loading, Notice, Row, s } from "@/components/ui";
import { api } from "@/lib/api";
import { inr } from "@/lib/format";
import { invalidate, useApi } from "@/lib/query";
import { colors } from "@/lib/theme";
import type { Message, ThreadDetail } from "@/lib/types";

const time = (iso: string) => {
  const d = new Date(iso);
  const today = new Date().toDateString() === d.toDateString();
  return d.toLocaleString("en-GB", today ? { hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
};

export default function ThreadScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  // Live updates: re-check every 5 s while the conversation is open.
  const { data, error, isLoading, refresh, refetch } = useApi<ThreadDetail>(`/api/m/threads/${id}`, { refetchInterval: 5000 });
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [showContext, setShowContext] = useState(false);
  const list = useRef<FlatList<Message>>(null);
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const count = data?.messages.length ?? 0;

  // Reading the thread marks it read; refresh the badge and inbox.
  useEffect(() => {
    if (count) invalidate("/api/m/me", "/api/m/threads");
  }, [count]);

  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorState error={error} onRetry={refresh} />;
  const { thread: t, offers, messages } = data;

  const send = async () => {
    const body = text.trim();
    if (!body) return;
    setSending(true);
    setSendError(null);
    try {
      await api(`/api/m/threads/${id}`, { body: { body } });
      setText("");
      await refetch();
      setTimeout(() => list.current?.scrollToEnd({ animated: true }), 100);
    } catch (e) {
      setSendError((e as Error).message);
    } finally {
      setSending(false);
    }
  };

  const withdraw = (offerId: string, ref: string) =>
    Alert.alert(`Withdraw offer ${ref}?`, "The buyer and trade desk will be told it's no longer available.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Withdraw",
        style: "destructive",
        onPress: async () => {
          await api(`/api/m/offers/${offerId}/withdraw`, { method: "POST" }).catch(() => {});
          invalidate("/api/m/dashboard");
          refetch();
        },
      },
    ]);

  const context = (
    <View style={{ gap: 12, marginBottom: 16 }}>
      <Pressable onPress={() => setShowContext(!showContext)}>
        <Card style={{ paddingVertical: 12 }}>
          <Row style={{ justifyContent: "space-between" }}>
            <Text style={[s.fine, { flex: 1 }]} numberOfLines={showContext ? undefined : 1}>
              {t.as === "supplier" ? t.buyerLabel : t.as === "admin" ? `${t.buyerLabel} ↔ ${t.supplierName ?? "Supplier"}` : (t.supplierName ?? "ImpexSphere trade desk")}
            </Text>
            <Ionicons name={showContext ? "chevron-up" : "information-circle-outline"} size={18} color={colors.muted} />
          </Row>
          {showContext && t.enquiry && (
            <View style={{ marginTop: 8 }}>
              <KV k="Listing" v={t.enquiry.listingTitle} />
              <KV k="Listed price" v={t.enquiry.listingPrice ? `${inr(t.enquiry.listingPrice)}/kg` : null} />
              <KV k="Quantity" v={t.enquiry.quantity} />
              <KV k="Destination" v={t.enquiry.country} />
              <KV k="Incoterm" v={t.enquiry.incoterm} />
              {t.enquiry.email && <KV k="Buyer" v={`${t.enquiry.name}, ${t.enquiry.company}\n${t.enquiry.email}`} />}
              {t.enquiry.listingSlug && (
                <Button title="View listing" variant="ghost" small style={{ marginTop: 10, alignSelf: "flex-start" }} onPress={() => router.push(`/listing/${t.enquiry!.listingSlug}`)} />
              )}
            </View>
          )}
          {showContext && t.rfq && (
            <View style={{ marginTop: 8 }}>
              <KV k="Request" v={`${t.rfq.ref} · ${t.rfq.commodity}`} />
              <KV k="Quantity" v={t.rfq.quantity} />
              <KV k="Destination" v={t.rfq.destination} />
              <KV k="Incoterm" v={t.rfq.incoterm} />
              <KV k="Target" v={t.rfq.targetPrice} />
              {t.rfq.buyerEmail && <KV k="Buyer" v={`${t.rfq.buyerName}, ${t.rfq.buyerCompany}\n${t.rfq.buyerEmail}`} />}
            </View>
          )}
        </Card>
      </Pressable>
      {offers.map((o) => (
        <OfferCard key={o.id} offer={o}>
          {t.as === "buyer" && <OfferActions offer={o} />}
          {t.as === "supplier" && ["submitted", "shared"].includes(o.status) && (
            <Button title="Withdraw offer" variant="danger" small style={{ marginTop: 12, alignSelf: "flex-start" }} onPress={() => withdraw(o.id, o.ref)} />
          )}
        </OfferCard>
      ))}
      {t.as === "supplier" && t.enquiry && (
        <Button
          title={offers.length ? "Send a revised quote" : "Send a quote"}
          icon="pricetag-outline"
          variant={offers.length ? "ghost" : "gold"}
          onPress={() => router.push({ pathname: "/offer", params: { enquiry: t.enquiry!.id, title: t.subject } })}
        />
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={headerHeight}>
      <Stack.Screen options={{ title: t.subject }} />
      <FlatList
        ref={list}
        data={messages}
        keyExtractor={(m) => m.id}
        ListHeaderComponent={context}
        contentContainerStyle={{ padding: 16, paddingBottom: 8 }}
        onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}
        renderItem={({ item: m }) => <Bubble m={m} />}
      />
      <View style={{ borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.bg2, padding: 10, paddingBottom: 10 + insets.bottom }}>
        {sendError && <Notice tone="error">{sendError}</Notice>}
        {t.closed && t.as !== "admin" ? (
          <Text style={[s.fine, { textAlign: "center", paddingVertical: 8 }]}>This conversation is closed.</Text>
        ) : (
          <Row gap={8} style={{ alignItems: "flex-end" }}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Write a message"
              placeholderTextColor={colors.muted}
              selectionColor={colors.gold}
              multiline
              style={[s.input, { flex: 1, maxHeight: 120, paddingVertical: 10 }]}
            />
            <Pressable
              onPress={send}
              disabled={sending || !text.trim()}
              accessibilityLabel="Send"
              style={{ backgroundColor: colors.gold, width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", opacity: sending || !text.trim() ? 0.5 : 1 }}
            >
              <Ionicons name="send" size={18} color={colors.onGold} />
            </Pressable>
          </Row>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

function Bubble({ m }: { m: Message }) {
  if (m.role === "system")
    return (
      <View style={{ alignSelf: "center", maxWidth: "92%", marginVertical: 8, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: colors.line2, backgroundColor: colors.panel }}>
        <Text style={{ color: colors.ink2, fontSize: 13, lineHeight: 19 }}>{m.body}</Text>
        <Text style={[s.fine, { marginTop: 4, fontSize: 11 }]}>{time(m.at)}</Text>
      </View>
    );
  return (
    <View style={{ alignSelf: m.mine ? "flex-end" : "flex-start", maxWidth: "82%", marginVertical: 4 }}>
      {!m.mine && <Text style={[s.fine, { marginBottom: 2, marginLeft: 4, color: m.role === "admin" ? colors.gold : colors.muted }]}>{m.author}</Text>}
      <View
        style={{
          padding: 11,
          borderRadius: 16,
          borderBottomRightRadius: m.mine ? 4 : 16,
          borderBottomLeftRadius: m.mine ? 16 : 4,
          backgroundColor: m.mine ? colors.gold : colors.panel2,
        }}
      >
        <Text style={{ color: m.mine ? colors.onGold : colors.ink, fontSize: 15, lineHeight: 21 }}>{m.body}</Text>
      </View>
      <Text style={[s.fine, { fontSize: 11, marginTop: 2, alignSelf: m.mine ? "flex-end" : "flex-start", marginHorizontal: 4 }]}>{time(m.at)}</Text>
    </View>
  );
}
