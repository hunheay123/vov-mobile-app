import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";

import GuideScreen from "../screens/navigation/GudieScreen";
import NavigationScreen from "../screens/navigation/NavigationScreen";
import RouteScreen from "../screens/navigation/RouteScreen";

const Stack = createNativeStackNavigator();

const NAVIGATION_SCREENS = [
  { name: "NavigationScreen", component: NavigationScreen },
  { name: "Route", component: RouteScreen },
  { name: "Guide", component: GuideScreen },
];

export default function NavigationStack() {
  return (
    <Stack.Navigator
      initialRouteName="NavigationScreen"
      screenOptions={{ headerShown: false }}
    >
      {NAVIGATION_SCREENS.map(({ name, component }) => (
        <Stack.Screen key={name} name={name} component={component} />
      ))}
    </Stack.Navigator>
  );
}
