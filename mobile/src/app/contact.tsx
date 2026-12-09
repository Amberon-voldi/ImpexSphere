import * as Linking from "expo-linking";
import { router } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import { FormHeading, LeadForm } from "@/components/LeadForm";
import { Card, Field, Ionicons, P, Row, s, Screen } from "@/components/ui";
import { site } from "@/lib/content";
import { colors } from "@/lib/theme";

export default function ContactScreen() {
  const [message, setMessage] = useState("");
  const links = [
    { title: "Need a price?", body: "Post a buying request and get offers from verified suppliers.", go: () => (router.back(), router.push("/rfq/new")) },
    { title: "Want to sell?", body: "Apply to list your commodities on the marketplace.", go: () => (router.back(), router.push("/sell")) },
    { title: site.company, body: "The company behind ImpexSphere.", go: () => Linking.openURL(site.companyUrl) },
  ];
  return (
    <Screen>
      <P muted style={{ marginBottom: 14 }}>Questions about a grade, a shipment or how we work? Send a message and a person will reply.</P>
      {links.map((l) => (
        <Card key={l.title} onPress={l.go} style={{ marginBottom: 10, paddingVertical: 12 }}>
          <Row style={{ justifyContent: "space-between" }}>
            <Text style={[s.h3, { flex: 1 }]}>{l.title}</Text>
            <Ionicons name="arrow-forward" size={16} color={colors.gold} />
          </Row>
          <Text style={s.fine}>{l.body}</Text>
        </Card>
      ))}
      <Card style={{ marginTop: 10 }}>
        <FormHeading title="Send a message" />
        <LeadForm
          kind="contact"
          extra={{ message }}
          canSubmit={!!message.trim()}
          submitLabel="Send message"
          done={["Message sent", "Our trade desk will reply by email, usually within one working day."]}
          fields={<Field label="Message" value={message} onChangeText={setMessage} multiline />}
        />
      </Card>
    </Screen>
  );
}
