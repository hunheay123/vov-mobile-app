import React from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
} from "react-native";

export default function SearchBar({
  targetInput,
  setTargetInput,
  onConfirm,
  onCancel,
  onSearch,
}) {
  return (
    <View style={styles.searchBar}>
      <TouchableOpacity style={styles.btn} onPress={onSearch}>
        <Text style={styles.btnTxt}>찾기</Text>
      </TouchableOpacity>

      <TextInput
        style={styles.input}
        placeholder="예: wallet, person, traffic light"
        placeholderTextColor="#999"
        value={targetInput}
        onChangeText={setTargetInput}
        autoCapitalize="none"
      />

      <TouchableOpacity
        style={[styles.btn, styles.btnConfirm]}
        onPress={onConfirm}
      >
        <Text style={styles.btnTxt}>확인</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.btn, styles.btnClear]}
        onPress={onCancel}
      >
        <Text style={styles.btnTxt}>취소</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  searchBar: {
    position: "absolute",
    zIndex: 10,
    top: 10,
    left: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  input: {
    flex: 1,
    height: 40,
    backgroundColor: "#1e1e1e",
    color: "#fff",
    borderRadius: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#333",
  },
  btn: {
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#2e7d32",
  },
  btnConfirm: { backgroundColor: "#3367d6" },
  btnClear: { backgroundColor: "#9e2a2a" },
  btnTxt: { color: "#fff", fontWeight: "bold" },
});
