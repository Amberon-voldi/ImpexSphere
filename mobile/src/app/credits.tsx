import * as Linking from "expo-linking";
import { Stack } from "expo-router";
import { Image, Pressable, Text, View } from "react-native";
import { P, s, Screen } from "@/components/ui";
import { PHOTOS } from "@/lib/photos";
import { colors } from "@/lib/theme";

const label = (slug: string) => slug.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());

/** Every commodity photo with its author and licence (required by CC BY / BY-SA). */
export default function CreditsScreen() {
  return (
    <Screen>
      <Stack.Screen options={{ title: "Photo credits" }} />
      <P muted style={{ marginBottom: 16 }}>
        Commodity photos are from Wikimedia Commons, used under the licences below. They show the kind of product, not a supplier&apos;s actual lot. Tap one to see the original.
      </P>
      {Object.entries(PHOTOS).map(([slug, list]) => (
        <View key={slug} style={{ marginBottom: 18 }}>
          <Text style={[s.h3, { marginBottom: 8 }]}>{label(slug)}</Text>
          {list.map((p, i) => (
            <Pressable key={i} onPress={() => Linking.openURL(p.credit.source)} style={{ flexDirection: "row", gap: 12, alignItems: "center", marginBottom: 10 }}>
              <Image source={p.src} style={{ width: 64, height: 48, borderRadius: 8 }} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.ink2, fontSize: 13 }} numberOfLines={1}>
                  {p.credit.title}
                </Text>
                <Text style={s.fine} numberOfLines={1}>
                  {p.credit.author} · {p.credit.license}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      ))}
    </Screen>
  );
}
