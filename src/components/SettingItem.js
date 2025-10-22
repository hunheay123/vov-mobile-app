import React from "react";
import { TouchableOpacity, View, Text } from "react-native";

const SettingItem = ({ icon, label, onPress, styles }) => {
  return (
    <TouchableOpacity style={styles.button} onPress={onPress}>
      <View style={styles.row}>
        <View style={styles.iconContainer}>{icon}</View>
        <View style={styles.textContainer}>
          <Text style={styles.text}>{label}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default SettingItem;
