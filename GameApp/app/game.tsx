import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { PrimaryButton } from "@/components/shared/primary-button";
import { formatCurrencyFromCents } from "@/lib/format";
import { useSession } from "@/providers/session-provider";

export default function GameScreen() {
  const router = useRouter();
  const { user } = useSession();
  const params = useLocalSearchParams<{ entryAmountCents?: string }>();
  const entryAmountCents = Number(params.entryAmountCents ?? "0");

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
