import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import * as Speech from "expo-speech";
import React, { useEffect, useState } from "react";
import BottomTabNavigator from "./src/components/BottomTabNavigation";
import Start from "./src/navigation/StartStack";
import Tutorial from "./src/navigation/TutorialStack";
import { CheckFirstLaunch } from "./src/utils/CheckFirstLaunch";

const Stack = createNativeStackNavigator();

export default function App() {
  const [isFirstLaunch, setIsFirstLaunch] = useState(null);

  useEffect(() => {
    const check = async () => {
      const { isFirst, error } = await CheckFirstLaunch();

      if (error) {
        Speech.speak("문제가 발생했습니다.");
      }

      setIsFirstLaunch(isFirst);
    };

    check();
  }, []);

  if (isFirstLaunch === null) {
    return null;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{ headerShown: false }}
        initialRouteName={isFirstLaunch ? "Start" : "Root"}
      >
        <Stack.Screen name="Tutorial" component={Tutorial} />
        <Stack.Screen name="Root" component={BottomTabNavigator} />
        <Stack.Screen name="Start" component={Start} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
