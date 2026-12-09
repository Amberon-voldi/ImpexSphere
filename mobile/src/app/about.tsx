import * as Linking from "expo-linking";
import { router, Stack } from "expo-router";
import { Text, View } from "react-native";
import { BrandLockup } from "@/components/brand";
import { Button, Card, Eyebrow, H1, H2, Ionicons, P, Row, s, Screen } from "@/components/ui";
import { phases, problems, site, tradeSteps, trustPillars, verticals } from "@/lib/content";
import { colors } from "@/lib/theme";

export default function AboutScreen() {
  return (
    <Screen>
      <Stack.Screen options={{ title: "About" }} />
      <BrandLockup />
      <H1 style={{ marginTop: 16 }}>A marketplace built on real trade.</H1>
      <P style={{ marginTop: 8 }}>
        ImpexSphere is the trading and sourcing marketplace of{" "}
        <Text style={{ color: colors.gold }} onPress={() => Linking.openURL(site.companyUrl)}>
          {site.company}
        </Text>
        . We started as an order-backed exporter of Indian spices, and every shipment adds a verified supplier to the network behind this marketplace.
      </P>

      <H2 style={{ marginTop: 28, marginBottom: 12 }}>Fixing what slows commodity trade down.</H2>
      <View style={{ gap: 10 }}>
        {problems.map(([a, b]) => (
          <Card key={a} style={{ padding: 14 }}>
            <Text style={[s.fine, { textDecorationLine: "line-through" }]}>{a}</Text>
            <Row style={{ marginTop: 6, alignItems: "flex-start" }}>
              <Ionicons name="checkmark-circle" size={17} color={colors.up} />
              <Text style={[s.p, { flex: 1, color: colors.ink }]}>{b}</Text>
            </Row>
          </Card>
        ))}
      </View>

      <H2 style={{ marginTop: 28 }}>Trading is the engine.</H2>
      <P muted style={{ marginBottom: 12 }}>Every trade adds a known supplier and buyer to the network the other three services depend on.</P>
      <View style={{ gap: 10 }}>
        {verticals.map((v) => (
          <Card key={v.key}>
            <Eyebrow>{v.key}</Eyebrow>
            <Text style={s.h3}>{v.title}</Text>
            <P muted style={{ marginTop: 4 }}>{v.body}</P>
          </Card>
        ))}
      </View>

      <H2 style={{ marginTop: 28 }}>Eight steps, no shortcuts.</H2>
      <P muted style={{ marginBottom: 12 }}>100% advance by default, 40–50% when negotiated. Procurement starts only after funds arrive.</P>
      <View>
        {tradeSteps.map((st, i) => (
          <Row key={st.title} style={{ alignItems: "flex-start" }} gap={12}>
            <View style={{ alignItems: "center" }}>
              <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: colors.gold, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ color: colors.gold, fontWeight: "700", fontSize: 13 }}>{i + 1}</Text>
              </View>
              {i < tradeSteps.length - 1 && <View style={{ width: 1, height: 26, backgroundColor: colors.line2 }} />}
            </View>
            <View style={{ flex: 1, paddingTop: 3 }}>
              <Text style={s.h3}>{st.title}</Text>
              <Text style={s.fine}>{st.body}</Text>
            </View>
          </Row>
        ))}
      </View>

      <H2 style={{ marginTop: 28, marginBottom: 12 }}>Why buyers trust it.</H2>
      <View style={{ gap: 10 }}>
        {trustPillars.map((t) => (
          <Card key={t.title}>
            <Text style={s.h3}>{t.title}</Text>
            <P muted style={{ marginTop: 4 }}>{t.body}</P>
          </Card>
        ))}
      </View>

      <H2 style={{ marginTop: 28 }}>Each phase builds on the last.</H2>
      <P muted style={{ marginBottom: 12 }}>We add paid tiers only when they deliver measurable value.</P>
      <View style={{ gap: 8 }}>
        {phases.map((p, i) => (
          <Card key={p.title} style={{ padding: 14 }}>
            <Text style={s.fine}>Phase {i + 1}</Text>
            <Text style={s.h3}>{p.title}</Text>
            <Text style={s.fine}>{p.body}</Text>
          </Card>
        ))}
      </View>

      <Row style={{ marginTop: 24, flexWrap: "wrap" }}>
        <Button title="Contact us" icon="mail-outline" onPress={() => router.push("/contact")} />
        <Button title={site.company} variant="ghost" icon="open-outline" onPress={() => Linking.openURL(site.companyUrl)} />
      </Row>
      <Text style={[s.fine, { marginTop: 20, color: colors.gold }]} onPress={() => router.push("/credits")}>
        Photo credits
      </Text>
    </Screen>
  );
}
