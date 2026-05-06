import { ConvexProvider } from "convex/react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";

import { convex } from "@/lib/convex";
import { SessionProvider } from "@/providers/session-provider";
import { ToastProvider } from "@/providers/toast-provider";

export default function RootLayout() {
  return (
    <ConvexProvider client={convex}>
      <ToastProvider>
        <SessionProvider>
          <Stack>
            <Stack.Screen name="auth" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="game" options={{ headerShown: false }} />
          </Stack>
          <StatusBar style="auto" />
        </SessionProvider>
      </ToastProvider>
    </ConvexProvider>
  );
}
