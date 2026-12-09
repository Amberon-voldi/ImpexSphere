import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useCallback, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AnimatedSplash } from "@/components/AnimatedSplash";
import { AuthProvider, useAuth } from "@/lib/auth";
import { queryClient } from "@/lib/query";
import { colors } from "@/lib/theme";

// The native splash stays up until AnimatedSplash has drawn the same picture over the app;
// that one animates and leaves once the saved session has been checked.
SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ duration: 150, fade: true });

function SplashGate() {
  const { ready } = useAuth();
  const [done, setDone] = useState(false);
  const finish = useCallback(() => setDone(true), []);
  return done ? null : <AnimatedSplash ready={ready} onDone={finish} />;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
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
            <Stack.Screen name="delete-account" options={{ presentation: "modal", title: "Delete account" }} />
          </Stack>
          <SplashGate />
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
