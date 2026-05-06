import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";

import { PrimaryButton } from "@/components/shared/primary-button";
import { formatCurrencyFromCents } from "@/lib/format";
import { launchUnityGameStub } from "@/lib/unity-launcher";
import { useSession } from "@/providers/session-provider";
import { useToast } from "@/providers/toast-provider";

export default function GameScreen() {
  const router = useRouter();
  const { user } = useSession();
  const { showInfo } = useToast();
  const params = useLocalSearchParams<{ entryAmountCents?: string }>();
  const entryAmountCents = Number(params.entryAmountCents ?? "0");

  useEffect(() => {
    if (!user) {
      return;
    }

    const launch = async () => {
      const result = await launchUnityGameStub({
        username: user.username,
        entryAmountCents,
      });
      showInfo(result.reason);
    };

    void launch();
  }, [entryAmountCents, showInfo, user]);

  if (!user) {
    return <Redirect href="/auth" />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Game Launch View</Text>
      <Text>Stub: Launch your Unity game from this screen.</Text>
      <Text>Entry amount: {formatCurrencyFromCents(entryAmountCents)}</Text>
      <PrimaryButton label="Back to Home" onPress={() => router.replace("/(tabs)")} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    padding: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
  },
});
