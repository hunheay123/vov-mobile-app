import { useEffect } from "react";
import * as Speech from "expo-speech";

export const useSpeakOnFocus = (navigation, message) => {
  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      Speech.speak(message);
    });
    return unsubscribe;
  }, [navigation, message]);
};
