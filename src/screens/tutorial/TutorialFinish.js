import React, { useEffect } from "react";
import { View, Text, StyleSheet, BackHandler } from "react-native";
import { backGround } from "../../styles/BackGround";
import { speakWithOptions, stopSpeech } from "../../utils/speechHelper";

export default function TutorialFinish({ route, navigation }) {
  const { rate, pitch } = route.params;

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => true
    );

    let timeoutId;

    const guidFinishTTS = () => {
      speakWithOptions(
        "튜토리얼이 끝났습니다. " +
          "다시 듣고 싶으면 설정에서 튜토리얼을 말씀하시면 됩니다. " +
          "메인인 객체 인식을 시작합니다.",
        { rate, pitch }
      );

      const delay = 9500 * (rate < 1 ? 1 + (1 - rate) : 1 / (1 + (rate - 1)));
      timeoutId = setTimeout(() => {
        navigation.replace("Root", { rate, pitch });
      }, delay);
    };

    guidFinishTTS();

    return () => {
      backHandler.remove();
      clearTimeout(timeoutId);
      stopSpeech();
    };
  }, [navigation, rate, pitch]);

  return (
    <View style={[backGround.main, styles.center]}>
      <Text style={styles.mainText}>튜토리얼 완료</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  mainText: {
    fontSize: 60,
    color: "#FFFFFF",
    textAlign: "center",
  },
});
