import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import StartScreen from "../screens/start/StartScreen";
import StartSpeechSetting from "../screens/start/StartSpeechSetting";

const Stack = createNativeStackNavigator();

const SCREENS = [
  { name: "StartScreen", component: StartScreen },
  { name: "StartSpeechSetting", component: StartSpeechSetting },
];

export default function StartStack() {
  return (
    <Stack.Navigator
      initialRouteName="StartScreen"
      screenOptions={{ headerShown: false }}
    >
      {SCREENS.map(({ name, component }) => (
        <Stack.Screen key={name} name={name} component={component} />
      ))}
    </Stack.Navigator>
  );
}
