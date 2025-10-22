import React, { useEffect } from "react";
import { Image, View, Vibration, BackHandler } from "react-native";
import { backGround } from "../../styles/BackGround";
import { image } from "../../styles/Image";
import { speakWithOptions, stopSpeech } from "../../utils/speechHelper";

export default function TutorialYoloDanger({ route, navigation }) {
  const { rate, pitch } = route.params;

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => true
    );

    let timeoutId;

    const TutorialYoloDangerTTS = () => {
      speakWithOptions("위험, 전방에 턱이 있습니다.", { rate, pitch });
      Vibration.vibrate([100, 500, 100, 500]);

      speakWithOptions(
        "이처럼 보행 중 위험 물체가 인식이 되면 진동과 함께 경고를 해줍니다.",
        { rate, pitch }
      );

      const delay = 8500 * (rate < 1 ? 1 + (1 - rate) : 1 / (1 + (rate - 1)));
      timeoutId = setTimeout(() => {
        navigation.navigate("TutorialOcrCommand", { rate, pitch });
      }, delay);
    };

    TutorialYoloDangerTTS();

    return () => {
      backHandler.remove();
      clearTimeout(timeoutId);
      stopSpeech();
    };
  }, [navigation, rate, pitch]);

  return (
    <View style={backGround.main}>
      <Image
        source={require("../../../assets/images/YoloDanger.png")}
        style={image.full}
      />
    </View>
  );
}
