import { StyleSheet, Text, View } from "react-native";

type LabeledValueProps = {
  label: string;
  value: string;
};

export function LabeledValue({ label, value }: LabeledValueProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 4,
  },
  label: {
    fontSize: 13,
    opacity: 0.7,
  },
  value: {
    fontSize: 20,
    fontWeight: "600",
  },
});
