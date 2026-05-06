import { Tabs, useRouter } from "expo-router";
import React, { useEffect } from "react";

import { useSession } from "@/providers/session-provider";

export default function TabLayout() {
  const router = useRouter();
  const { user } = useSession();

  useEffect(() => {
    if (!user) {
      router.replace("/auth");
    }
  }, [router, user]);

  if (!user) {
    return null;
  }

  return (
    <Tabs screenOptions={{ headerShown: true }}>
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: "Account",
        }}
      />
    </Tabs>
  );
}
