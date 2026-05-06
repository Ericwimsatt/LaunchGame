import { useMutation, useQuery } from "convex/react";
import { Redirect } from "expo-router";
import { useMemo, useState } from "react";
import { Alert, StyleSheet, TextInput, View } from "react-native";

import { LabeledValue } from "@/components/shared/labeled-value";
import { PrimaryButton } from "@/components/shared/primary-button";
import { ScreenContainer } from "@/components/shared/screen-container";
import { api } from "@/convex/_generated/api";
import { formatCurrencyFromCents } from "@/lib/format";
import { useSession } from "@/providers/session-provider";

export default function AccountScreen() {
  const { user, setUser } = useSession();
  const [amountInput, setAmountInput] = useState("");
  const addFunds = useMutation(api.users.addFunds);
  const refreshedUser = useQuery(api.users.getById, user ? { userId: user._id } : "skip");

  const displayUser = useMemo(() => refreshedUser ?? user, [refreshedUser, user]);

  if (!displayUser) {
    return <Redirect href="/auth" />;
  }

  const handleAddFunds = async () => {
    const dollars = Number(amountInput);
    if (!Number.isFinite(dollars) || dollars <= 0) {
      Alert.alert("Enter a valid amount");
      return;
    }

    const amountCents = Math.round(dollars * 100);

    try {
      const updatedUser = await addFunds({ userId: displayUser._id, amountCents });
      setUser(updatedUser);
      setAmountInput("");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to add funds.";
      Alert.alert("Error", message);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.content}>
        <LabeledValue label="Username" value={displayUser.username} />
        <LabeledValue
          label="Balance"
          value={formatCurrencyFromCents(displayUser.balanceCents)}
        />
        <TextInput
          placeholder="Amount to add in dollars"
          keyboardType="decimal-pad"
          value={amountInput}
          onChangeText={setAmountInput}
          style={styles.input}
        />
        <PrimaryButton label="Add Funds" onPress={handleAddFunds} />
        <PrimaryButton label="Log Out" onPress={() => setUser(null)} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#999",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
});
