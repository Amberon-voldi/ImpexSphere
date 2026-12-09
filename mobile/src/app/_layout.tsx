import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthProvider, useAuth } from "@/lib/auth";
import { queryClient } from "@/lib/query";
import { colors } from "@/lib/theme";

// Keep the splash up until the saved session has been checked, so the app doesn't flash signed-out.
SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ duration: 300, fade: true });

function SplashGate() {
  const { ready } = useAuth();
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);
  return null;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <SplashGate />
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.bg },
              headerTintColor: colors.ink,
              headerTitleStyle: { fontWeight: "700" },
              headerShadowVisible: false,
              headerBackButtonDisplayMode: "minimal",
              contentStyle: { backgroundColor: colors.bg },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="login" options={{ presentation: "modal", title: "Sign in" }} />
            <Stack.Screen name="signup" options={{ presentation: "modal", title: "Create account" }} />
            <Stack.Screen name="forgot" options={{ presentation: "modal", title: "Reset password" }} />
            <Stack.Screen name="quote" options={{ presentation: "modal", title: "Request a quote" }} />
            <Stack.Screen name="offer" options={{ presentation: "modal", title: "Send an offer" }} />
            <Stack.Screen name="rfq/new" options={{ presentation: "modal", title: "Post a buying request" }} />
            <Stack.Screen name="dashboard/listing/[id]" options={{ presentation: "modal", title: "Update listing" }} />
            <Stack.Screen name="dashboard/editor" options={{ presentation: "modal", title: "Listing" }} />
            <Stack.Screen name="dashboard/company" options={{ presentation: "modal", title: "Company profile" }} />
            <Stack.Screen name="search" options={{ presentation: "modal", title: "Search" }} />
            <Stack.Screen name="contact" options={{ presentation: "modal", title: "Contact the trade desk" }} />
            <Stack.Screen name="rfq/respond" options={{ presentation: "modal", title: "Send your details" }} />
          </Stack>
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
