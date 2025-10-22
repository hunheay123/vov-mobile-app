import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import Feather from "@expo/vector-icons/Feather";
import { backGround } from "../../styles/BackGround";
import { button } from "../../styles/Button";
import { text } from "../../styles/Text";
import { useSpeakOnFocus } from "../../hooks/setting/useSpeakOnFocus";
import SettingItem from "../../components/SettingItem";
import { Linking } from "react-native";

const SettingScreen = () => {
  const navigation = useNavigation();
  useSpeakOnFocus(navigation, "설정");

  const menuItems = [
    {
      label: "튜토리얼",
      icon: (
        <MaterialCommunityIcons
          name="help-circle-outline"
          size={60}
          color="#fff"
        />
      ),
      onPress: () => navigation.replace("Tutorial"),
    },
    {
      label: "음성 설정",
      icon: <Feather name="volume-2" size={60} color="#fff" />,
      onPress: () => navigation.navigate("SettingSpeech"),
    },
    {
      label: "즐겨찾는 장소",
      icon: (
        <MaterialCommunityIcons name="star-outline" size={60} color="#fff" />
      ),
      onPress: () => navigation.navigate("Favorites"),
    },
    {
      label: "문의 연락처",
      icon: <MaterialCommunityIcons name="instagram" size={60} color="#fff" />,
      onPress: () =>
        Linking.openURL("https://www.instagram.com/vovproject_dd/"),
    },
  ];

  return (
    <View style={{ flex: 1, flexDirection: "column" }}>
      <View
        style={[
          backGround.main,
          { paddingHorizontal: 15, paddingTop: 30, justifyContent: "center" },
        ]}
      >
        <View style={styles.row}>
          <View style={styles.iconContainer}>
            <Feather name="settings" size={70} color="#FF8C42" />
          </View>
          <View style={styles.textContainer}>
            <Text style={text.header}>설정</Text>
          </View>
        </View>
      </View>

      {menuItems.map((item, index) => (
        <SettingItem
          key={index}
          icon={item.icon}
          label={item.label}
          onPress={item.onPress}
          styles={{
            ...styles,
            button: [button.blackButton, { justifyContent: "center" }],
          }}
        />
      ))}
    </View>
  );
};

export default SettingScreen;

export const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  iconContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "flex-start",
    paddingLeft: 15,
  },
  textContainer: {
    flex: 3,
    justifyContent: "center",
  },
  text: {
    fontSize: 45,
    color: "#FFFFFF",
    textAlign: "center",
  },
});
