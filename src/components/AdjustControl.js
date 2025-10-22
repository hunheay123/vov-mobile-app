import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default function AdjustControl({
  label,
  value,
  onIncrease,
  onDecrease,
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity style={styles.button} onPress={onDecrease}>
        <Text style={styles.buttonText}>-</Text>
      </TouchableOpacity>
      <Text style={styles.value}>{value.toFixed(1)}</Text>
      <TouchableOpacity style={styles.button} onPress={onIncrease}>
        <Text style={styles.buttonText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  label: { fontSize: 30, color: "#fff" },
  value: { fontSize: 30, color: "#fff", marginHorizontal: 10 },
  button: {
    backgroundColor: "#4FC3F7",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  buttonText: { fontSize: 25, color: "#fff", fontWeight: "bold" },
});
