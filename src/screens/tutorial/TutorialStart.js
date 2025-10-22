import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  BackHandler,
  TouchableOpacity,
} from "react-native";
import { backGround } from "../../styles/BackGround";
import { LoadSpeechInfo } from "../../utils/LoadSpeechInfo";
import { speakWithOptions, stopSpeech } from "../../utils/speechHelper";

export default function TutorialStart({ navigation }) {
  const [rate, setRate] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => true
    );

    let timeoutId;

    const startTutorial = async () => {
      await LoadSpeechInfo(setRate, setPitch);

      speakWithOptions(
        "안녕하십니까. Vision of Vision 입니다. " +
          "Vision of Vision은 명령어를 기반으로 앱을 동작시킬 수 있습니다. " +
          "튜토리얼을 시작하겠습니다.",
        { rate, pitch }
      );

      const delay = 11000 * (rate < 1 ? 1 + (1 - rate) : 1 / (1 + (rate - 1)));
      timeoutId = setTimeout(() => {
        navigation.navigate("TutorialYoloCommand", { rate, pitch });
      }, delay);
    };

    startTutorial();

    return () => {
      backHandler.remove();
      clearTimeout(timeoutId);
      stopSpeech();
    };
  }, [navigation, rate, pitch]);

  const skip = () => {
    stopSpeech();
    navigation.replace("Root");
  };

  return (
    <View style={[backGround.main, styles.center]}>
      <Text style={styles.mainText}>VoV</Text>

      <TouchableOpacity style={styles.skipButton} onPress={skip}>
        <Text style={styles.skipText}>튜토리얼 스킵</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  mainText: {
    fontSize: 90,
    color: "#FFFFFF",
    textAlign: "center",
  },
  skipButton: {
    backgroundColor: "#4FC3F7",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginHorizontal: 6,
  },
  skipText: {
    fontSize: 30,
    color: "#FFFFFF",
    textAlign: "center",
  },
});
