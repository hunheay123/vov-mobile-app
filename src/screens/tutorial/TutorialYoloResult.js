import React, { useEffect } from "react";
import { Image, View, BackHandler } from "react-native";
import { backGround } from "../../styles/BackGround";
import { image } from "../../styles/Image";
import { speakWithOptions, stopSpeech } from "../../utils/speechHelper";

export default function TutorialYoloResult({ route, navigation }) {
  const { rate, pitch } = route.params;

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => true
    );

    let timeoutId;

    const TutorialYoloResultTTS = () => {
      speakWithOptions(
        "책 탐지. " +
          "이와 같이 객체 인식에 성공하면 탐지된 물건을 안내해줍니다.",
        { rate, pitch }
      );

      const delay = 7000 * (rate < 1 ? 1 + (1 - rate) : 1 / (1 + (rate - 1)));
      timeoutId = setTimeout(() => {
        navigation.navigate("TutorialYoloDanger", { rate, pitch });
      }, delay);
    };

    TutorialYoloResultTTS();

    return () => {
      backHandler.remove();
      clearTimeout(timeoutId);
      stopSpeech();
    };
  }, [navigation, rate, pitch]);

  return (
    <View style={backGround.main}>
      <Image
        source={require("../../../assets/images/YoloResult.png")}
        style={image.full}
      />
    </View>
  );
}
