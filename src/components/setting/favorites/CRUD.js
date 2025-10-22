import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

const CRUD = ({ onAdd }) => (
  <View style={styles.CRUD}>
    <View style={styles.row}>
      <View style={{ flex: 2 }} />
      <TouchableOpacity style={[styles.button, { flex: 1 }]} onPress={onAdd}>
        <View style={styles.buttonInner}>
          <MaterialCommunityIcons
            name="plus-circle-outline"
            size={40}
            color="#FFF"
          />
          <Text style={styles.text}>추가</Text>
        </View>
      </TouchableOpacity>
    </View>
  </View>
);

const styles = StyleSheet.create({
  CRUD: { flex: 1, justifyContent: "center" },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  button: { justifyContent: "center" },
  buttonInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  text: { fontSize: 30, color: "#FFF", marginLeft: 8 },
});

export default CRUD;
