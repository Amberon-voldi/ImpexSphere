import { router, Tabs } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Wordmark } from "@/components/brand";
import type { ColorValue } from "react-native";
import { Ionicons, type IconName } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { useApi } from "@/lib/query";
import { useSaved } from "@/lib/saved";
import { colors } from "@/lib/theme";

const icon = (name: IconName, active: IconName) =>
  function TabIcon({ color, focused, size }: { color: ColorValue; focused: boolean; size: number }) {
    return <Ionicons name={focused ? active : name} size={size} color={typeof color === "string" ? color : colors.muted} />;
  };

function HeaderActions() {
  const { shortlist } = useSaved();
  return (
    <View style={{ flexDirection: "row", gap: 18, marginRight: 16 }}>
      <Pressable onPress={() => router.push("/search")} hitSlop={10} accessibilityLabel="Search">
        <Ionicons name="search" size={22} color={colors.ink} />
      </Pressable>
      <Pressable onPress={() => router.push("/shortlist")} hitSlop={10} accessibilityLabel={`Shortlist, ${shortlist.length} saved`}>
        <Ionicons name={shortlist.length ? "bookmark" : "bookmark-outline"} size={22} color={shortlist.length ? colors.gold : colors.ink} />
        {shortlist.length > 0 && (
          <View style={{ position: "absolute", top: -6, right: -10, backgroundColor: colors.gold, borderRadius: 8, minWidth: 16, paddingHorizontal: 3, alignItems: "center" }}>
            <Text style={{ color: colors.onGold, fontSize: 10, fontWeight: "800" }}>{shortlist.length}</Text>
          </View>
        )}
      </Pressable>
    </View>
  );
}

export default function TabLayout() {
  const { user } = useAuth();
  // Unread badge, checked every 30 s while signed in.
  const { data } = useApi<{ unread: number }>(user ? "/api/m/me" : null, { refetchInterval: 30_000 });
  const unread = user ? (data?.unread ?? 0) : 0;
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.ink,
        headerTitleStyle: { fontWeight: "700" },
        headerShadowVisible: false,
        tabBarStyle: { backgroundColor: colors.bg2, borderTopColor: colors.line },
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: colors.muted,
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "Home", headerTitle: () => <Wordmark size={17} />, headerTitleAlign: "left", headerRight: () => <HeaderActions />, tabBarIcon: icon("home-outline", "home") }}
      />
      <Tabs.Screen name="market" options={{ title: "Market", headerRight: () => <HeaderActions />, tabBarIcon: icon("storefront-outline", "storefront") }} />
      <Tabs.Screen
        name="inbox"
        options={{ title: "Messages", tabBarIcon: icon("chatbubbles-outline", "chatbubbles"), tabBarBadge: unread ? (unread > 99 ? "99+" : unread) : undefined }}
      />
      <Tabs.Screen name="account" options={{ title: user?.supplier ? "Business" : "Account", tabBarIcon: icon("person-circle-outline", "person-circle") }} />
    </Tabs>
  );
}
