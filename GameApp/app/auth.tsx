import { useMutation } from "convex/react";
import { Redirect } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, Text, TextInput, View } from "react-native";

import { PrimaryButton } from "@/components/shared/primary-button";
import { ScreenContainer } from "@/components/shared/screen-container";
import { api } from "@/convex/_generated/api";
import { useSession } from "@/providers/session-provider";

export default function AuthScreen() {
  const { user, setUser } = useSession();
  const upsertByUsername = useMutation(api.users.upsertByUsername);
  const [username, setUsername] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) {
    return <Redirect href="/(tabs)" />;
  }

  const handleSubmit = async () => {
    const normalized = username.trim();
    if (!normalized) {
      Alert.alert("Username is required");
      return;
    }

    try {
      setIsSubmitting(true);
      const sessionUser = await upsertByUsername({ username: normalized });
      setUser(sessionUser);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to continue.";
      Alert.alert("Error", message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.content}>
        <Text style={styles.title}>Create account or log in</Text>
        <TextInput
          placeholder="Username"
          value={username}
          autoCapitalize="none"
          autoCorrect={false}
          onChangeText={setUsername}
          style={styles.input}
        />
        <PrimaryButton
          label={isSubmitting ? "Please wait..." : "Continue"}
          onPress={handleSubmit}
          disabled={isSubmitting}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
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
