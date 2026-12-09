import * as Linking from "expo-linking";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Text, View } from "react-native";
import { SignInPrompt } from "@/components/SignInPrompt";
import { Button, Card, Empty, Eyebrow, H1, Ionicons, Notice, P, Row, s, Screen, SectionHeader, StatusPill, Tag } from "@/components/ui";
import { api, webUrl } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { ago } from "@/lib/format";
import { useApi } from "@/lib/query";
import { colors } from "@/lib/theme";

type AccountData = {
  rfqs: { ref: string; commodity: string; quantity: string; destination: string; status: string; createdAt: string; offers: number }[];
  quotes: { id: string; commodity: string | null; quantity: string | null; service: string | null; status: string; createdAt: string; slug: string | null; threadId: string | null; quotes: number }[];
};

export default function AccountScreen() {
  const { user, signOut } = useAuth();
  const { data, refresh, pulling } = useApi<AccountData>(user ? "/api/m/account" : null);
  const [verifyMsg, setVerifyMsg] = useState<{ ok?: string; error?: string } | null>(null);

  if (!user)
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <SignInPrompt icon="person-circle-outline" title="Your ImpexSphere account" body="Track your buying requests, compare offers and quotations, or manage your listings as a supplier." />
        <View style={{ padding: 16, gap: 10 }}>
          <LinkRow icon="bookmark-outline" label="Shortlist" onPress={() => router.push("/shortlist")} />
          <LinkRow icon="business-outline" label="Sell on ImpexSphere" onPress={() => router.push("/sell")} />
          <LinkRow icon="information-circle-outline" label="About us" onPress={() => router.push("/about")} />
          <LinkRow icon="mail-outline" label="Contact the trade desk" onPress={() => router.push("/contact")} />
          <LinkRow icon="shield-outline" label="Privacy policy" onPress={() => Linking.openURL(webUrl("/privacy"))} />
        </View>
      </View>
    );

  const resend = async () => {
    try {
      const r = await api<{ ok: string }>("/api/m/me/verify", { method: "POST" });
      setVerifyMsg({ ok: r.ok });
    } catch (e) {
      setVerifyMsg({ error: (e as Error).message });
    }
  };

  return (
    <Screen onRefresh={refresh} refreshing={pulling}>
      <Eyebrow>{user.role === "admin" ? "Trade desk" : user.supplier ? "Supplier" : "Buyer"}</Eyebrow>
      <H1>Hello, {user.name.split(" ")[0]}.</H1>
      <P muted>{user.email}</P>

      {!user.emailVerified && (
        <Card style={{ marginTop: 16, borderColor: colors.gold + "55" }}>
          <Text style={s.h3}>Confirm your email</Text>
          <P muted style={{ marginTop: 4 }}>
            We sent a link to {user.email}. Confirming attaches anything you sent with this address before you signed up.
          </P>
          {verifyMsg && <Notice tone={verifyMsg.ok ? "ok" : "error"}>{verifyMsg.ok ?? verifyMsg.error}</Notice>}
          <Button title="Send a new link" variant="ghost" small onPress={resend} style={{ alignSelf: "flex-start", marginTop: 8 }} />
        </Card>
      )}

      {user.supplier && (
        <Card onPress={() => router.push("/dashboard")} style={{ marginTop: 16, borderColor: colors.gold + "55" }}>
          <Row style={{ justifyContent: "space-between" }}>
            <View style={{ flex: 1 }}>
              <Text style={s.h3}>{user.supplier.name}</Text>
              <Row style={{ marginTop: 4 }}>
                <StatusPill status={user.supplier.status} />
                <Text style={s.fine}>Listings, quote requests, offers</Text>
              </Row>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.gold} />
          </Row>
        </Card>
      )}

      {user.role === "admin" && (
        <Card style={{ marginTop: 16 }}>
          <Text style={s.h3}>Admin console</Text>
          <P muted style={{ marginTop: 4 }}>Review offers, suppliers, buying requests and enquiries.</P>
          <Button title="Open trade desk" small icon="shield-checkmark-outline" onPress={() => router.push("/admin")} style={{ alignSelf: "flex-start", marginTop: 10 }} />
        </Card>
      )}

      <SectionHeader title="Your buying requests" action="New" onAction={() => router.push("/rfq/new")} />
      {data?.rfqs.length ? (
        <View style={{ gap: 10 }}>
          {data.rfqs.map((r) => (
            <Card key={r.ref} onPress={() => router.push(`/request/${r.ref}`)}>
              <Row style={{ justifyContent: "space-between" }}>
                <Text style={s.h3} numberOfLines={1}>
                  {r.commodity}
                </Text>
                <StatusPill status={r.status === "pending" ? "in_review" : r.status} />
              </Row>
              <Text style={s.fine}>
                {r.quantity} → {r.destination} · {ago(r.createdAt)}
              </Text>
              {r.offers > 0 && (
                <View style={{ marginTop: 8 }}>
                  <Tag tone="gold">
                    {r.offers} offer{r.offers === 1 ? "" : "s"}
                  </Tag>
                </View>
              )}
            </Card>
          ))}
        </View>
      ) : (
        <Empty icon="document-text-outline" title="No buying requests yet" body="Post what you need and verified suppliers will send offers." />
      )}

      <SectionHeader title="Quote & sample requests" />
      {data?.quotes.length ? (
        <View style={{ gap: 10 }}>
          {data.quotes.map((q) => (
            <Card key={q.id} onPress={() => (q.threadId ? router.push(`/thread/${q.threadId}`) : q.slug && router.push(`/listing/${q.slug}`))}>
              <Row style={{ justifyContent: "space-between" }}>
                <Text style={[s.h3, { flex: 1 }]} numberOfLines={1}>
                  {q.service === "sample" ? "Sample · " : ""}
                  {q.commodity ?? "Quote request"}
                </Text>
                <Text style={s.fine}>{ago(q.createdAt)}</Text>
              </Row>
              <Row style={{ marginTop: 6 }}>
                {q.quantity && <Text style={s.fine}>{q.quantity}</Text>}
                {q.quotes > 0 && <Tag tone="gold">{q.quotes} quote{q.quotes === 1 ? "" : "s"}</Tag>}
              </Row>
            </Card>
          ))}
        </View>
      ) : (
        <Empty icon="pricetag-outline" title="No quote requests yet" body="Open any listing and tap Request a quote." />
      )}

      <SectionHeader title="Settings" />
      <View style={{ gap: 10 }}>
        <LinkRow icon="person-outline" label="Profile & password" onPress={() => router.push("/settings")} />
        <LinkRow icon="bookmark-outline" label="Shortlist" onPress={() => router.push("/shortlist")} />
        <LinkRow icon="people-outline" label="Supplier directory" onPress={() => router.push("/suppliers")} />
        {!user.supplier && user.role !== "admin" && <LinkRow icon="business-outline" label="Sell on ImpexSphere" onPress={() => router.push("/sell")} />}
        <LinkRow icon="information-circle-outline" label="About us" onPress={() => router.push("/about")} />
        <LinkRow icon="mail-outline" label="Contact the trade desk" onPress={() => router.push("/contact")} />
        <LinkRow icon="globe-outline" label="Open the website" onPress={() => Linking.openURL(webUrl("/"))} />
        <LinkRow icon="shield-outline" label="Privacy policy" onPress={() => Linking.openURL(webUrl("/privacy"))} />
        <LinkRow icon="trash-outline" label="Delete account" onPress={() => router.push("/delete-account")} />
      </View>
      <Button
        title="Sign out"
        variant="danger"
        icon="log-out-outline"
        style={{ marginTop: 24 }}
        onPress={() =>
          Alert.alert("Sign out?", undefined, [
            { text: "Cancel", style: "cancel" },
            { text: "Sign out", style: "destructive", onPress: () => void signOut() },
          ])
        }
      />
    </Screen>
  );
}

function LinkRow({ icon, label, onPress }: { icon: React.ComponentProps<typeof Ionicons>["name"]; label: string; onPress: () => void }) {
  return (
    <Card onPress={onPress} style={{ paddingVertical: 14 }}>
      <Row style={{ justifyContent: "space-between" }}>
        <Row gap={12}>
          <Ionicons name={icon} size={20} color={colors.gold} />
          <Text style={{ color: colors.ink, fontSize: 15 }}>{label}</Text>
        </Row>
        <Ionicons name="chevron-forward" size={18} color={colors.muted} />
      </Row>
    </Card>
  );
}
