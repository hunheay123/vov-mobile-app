import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import SettingScreen from "../screens/setting/SettingScreen";
import SettingSpeech from "../screens/setting/SettingSpeech";
import SettingFavorite from "../screens/setting/SettingFavorite";

const Stack = createNativeStackNavigator();

export default function SettingStack() {
  return (
    <Stack.Navigator
      initialRoutName="SettingMain"
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="SettingMain" component={SettingScreen} />
      <Stack.Screen name="SettingSpeech" component={SettingSpeech} />
      <Stack.Screen name="Favorites" component={SettingFavorite} />
    </Stack.Navigator>
  );
}
