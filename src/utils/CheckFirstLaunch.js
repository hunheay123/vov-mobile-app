import AsyncStorage from "@react-native-async-storage/async-storage";

export const CheckFirstLaunch = async () => {
  try {
    const launchValue = await AsyncStorage.getItem("hasLaunch");
    if (launchValue === "true") {
      return { isFirst: false };
    } else {
      await AsyncStorage.setItem("isLaunch", "true");
      return { isFirst: true };
    }
  } catch (e) {
    return { isFirst: false, error: e };
  }
};
