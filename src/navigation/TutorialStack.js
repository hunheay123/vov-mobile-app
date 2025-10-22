import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import TutorialStart from "../screens/tutorial/TutorialStart";
import TutorialYoloCommand from "../screens/tutorial/TutorialYoloCommand";
import TutorialYoloResult from "../screens/tutorial/TutorialYoloResult";
import TutorialYoloDanger from "../screens/tutorial/TutorialYoloDanger";
import TutorialOcrCommand from "../screens/tutorial/TutorialOcrCommand";
import TutorialOcrResult from "../screens/tutorial/TutorialOcrResult";
import TutorialNavigationCommand from "../screens/tutorial/TutorialNavigationCommand";
import TutorialNavigationDestinationResult from "../screens/tutorial/TutorialNavigationDestinationResult";
import TutorialNavigationMapResult from "../screens/tutorial/TutorialNavigationMapResult";
import TutorialSetting from "../screens/tutorial/TutorialSetting";
import TutorialFinish from "../screens/tutorial/TutorialFinish";

const Stack = createNativeStackNavigator();

const TUTORIAL_SCREENS = [
  { name: "TutorialStart", component: TutorialStart },
  { name: "TutorialYoloCommand", component: TutorialYoloCommand },
  { name: "TutorialYoloResult", component: TutorialYoloResult },
  { name: "TutorialYoloDanger", component: TutorialYoloDanger },
  { name: "TutorialOcrCommand", component: TutorialOcrCommand },
  { name: "TutorialOcrResult", component: TutorialOcrResult },
  { name: "TutorialNavigationCommand", component: TutorialNavigationCommand },
  {
    name: "TutorialNavigationDestinationResult",
    component: TutorialNavigationDestinationResult,
  },
  {
    name: "TutorialNavigationMapResult",
    component: TutorialNavigationMapResult,
  },
  { name: "TutorialSetting", component: TutorialSetting },
  { name: "TutorialFinish", component: TutorialFinish },
];

export default function TutorialStack() {
  return (
    <Stack.Navigator
      initialRouteName="TutorialStart"
      screenOptions={{ headerShown: false }}
    >
      {TUTORIAL_SCREENS.map(({ name, component }) => (
        <Stack.Screen key={name} name={name} component={component} />
      ))}
    </Stack.Navigator>
  );
}
