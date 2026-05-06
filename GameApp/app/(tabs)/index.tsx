import Slider from "@react-native-community/slider";
import { Image } from "expo-image";
import { Redirect, useRouter } from "expo-router";
import { useMutation, useQuery } from "convex/react";
import { useMemo, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

import { PrimaryButton } from "@/components/shared/primary-button";
import { ScreenContainer } from "@/components/shared/screen-container";
import { api } from "@/convex/_generated/api";
import { formatCurrencyFromCents } from "@/lib/format";
import { useSession } from "@/providers/session-provider";
import { useToast } from "@/providers/toast-provider";

const ENTRY_OPTIONS_CENTS = [5, 10, 25, 50, 100];

export default function HomeScreen() {
  const router = useRouter();
  const { isHydrated, user, setUser } = useSession();
  const { showError, showSuccess } = useToast();
  const [sliderIndex, setSliderIndex] = useState(0);
  const launchGame = useMutation(api.users.launchGame);
  const refreshedUser = useQuery(api.users.getById, user ? { userId: user._id } : "skip");

  const displayUser = useMemo(() => refreshedUser ?? user, [refreshedUser, user]);
  const selectedEntryCents = ENTRY_OPTIONS_CENTS[sliderIndex] ?? ENTRY_OPTIONS_CENTS[0];

  if (!isHydrated) {
    return (
      <ScreenContainer>
        <ActivityIndicator />
      </ScreenContainer>
    );
  }

  if (!displayUser) {
    return <Redirect href="/auth" />;
  }

  const handleLaunch = async () => {
    try {
      const updatedUser = await launchGame({
        userId: displayUser._id,
        entryAmountCents: selectedEntryCents,
      });

      setUser(updatedUser);
      showSuccess(`Launched game for ${formatCurrencyFromCents(selectedEntryCents)}.`);
      router.push({
        pathname: "/game",
        params: { entryAmountCents: String(selectedEntryCents) },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to launch game.";
      showError(message);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.content}>
        <Text style={styles.balanceLabel}>
          Balance: {formatCurrencyFromCents(displayUser.balanceCents)}
        </Text>

        <Pressable style={styles.heroContainer} onPress={handleLaunch}>
          <Image
            source={require("@/assets/images/icon.png")}
            style={styles.heroImage}
            contentFit="cover"
          />
          <Text style={styles.heroText}>Tap image to launch game</Text>
        </Pressable>

        <View style={styles.sliderGroup}>
          <Text>Entry amount: {formatCurrencyFromCents(selectedEntryCents)}</Text>
          <Slider
            value={sliderIndex}
            minimumValue={0}
            maximumValue={ENTRY_OPTIONS_CENTS.length - 1}
            step={1}
            onValueChange={(value) => setSliderIndex(Math.round(value))}
          />
          <Text style={styles.optionsText}>$0.05  $0.10  $0.25  $0.50  $1.00</Text>
        </View>

        <PrimaryButton label="Launch Game" onPress={handleLaunch} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
  },
  balanceLabel: {
    fontSize: 18,
    fontWeight: "600",
  },
  heroContainer: {
    borderWidth: 1,
    borderColor: "#999",
    borderRadius: 8,
    overflow: "hidden",
  },
  heroImage: {
    width: "100%",
    height: 220,
  },
  heroText: {
    padding: 12,
    fontWeight: "600",
  },
  sliderGroup: {
    gap: 8,
  },
  optionsText: {
    fontSize: 12,
    opacity: 0.7,
  },
});
