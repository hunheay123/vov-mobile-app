import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import NavigationStack from "../navigation/NavigationStack";
import Setting from "../navigation/SettingStack";
import HomeScreen from "../screens/HomeScreen";
import OCRScreen from "../screens/OCRScreen";

const Tab = createBottomTabNavigator();

const TAB_CONFIG = [
  {
    name: "Home",
    component: HomeScreen,
    label: "Home",
    icon: (color) => (
      <MaterialCommunityIcons name="home" size={30} color={color} />
    ),
  },
  {
    name: "OCR",
    component: OCRScreen,
    label: "OCR",
    icon: (color) => (
      <MaterialCommunityIcons
        name="format-text-variant"
        size={30}
        color={color}
      />
    ),
  },
  {
    name: "Navigation",
    component: NavigationStack,
    label: "길찾기",
    icon: (color) => (
      <MaterialCommunityIcons name="map-search" size={30} color={color} />
    ),
  },
  {
    name: "Setting",
    component: Setting,
    label: "설정",
    icon: (color) => (
      <Ionicons name="settings-outline" size={30} color={color} />
    ),
  },
];

const BottomTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#FF8C42",
        tabBarInactiveTintColor: "#FFFFFF",
        tabBarStyle: {
          backgroundColor: "#121212",
        },
      }}
    >
      {TAB_CONFIG.map(({ name, component, label, icon }) => (
        <Tab.Screen
          key={name}
          name={name}
          component={component}
          options={{
            tabBarLabel: label,
            tabBarIcon: ({ color }) => icon(color),
          }}
        />
      ))}
    </Tab.Navigator>
  );
};

export default BottomTabNavigator;
