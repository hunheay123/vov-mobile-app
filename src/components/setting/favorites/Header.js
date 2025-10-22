import React from "react";
import { View, Text, StyleSheet } from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { text } from "../../../styles/Text";

const Header = () => (
  <View style={styles.header}>
    <View style={styles.row}>
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons name="star-outline" size={70} color="#FF8C42" />
      </View>
      <View style={styles.textContainer}>
        <Text style={text.header}>즐겨찾기</Text>
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  header: { flex: 1, justifyContent: "center" },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  iconContainer: { flex: 1, alignItems: "flex-start", paddingLeft: 20 },
  textContainer: { flex: 3, justifyContent: "center" },
});

export default Header;
