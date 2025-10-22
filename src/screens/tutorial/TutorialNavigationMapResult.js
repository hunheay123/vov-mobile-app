import React, { useEffect } from "react";
import { Image, View, BackHandler } from "react-native";
import { backGround } from "../../styles/BackGround";
import { image } from "../../styles/Image";
import { speakWithOptions, stopSpeech } from "../../utils/speechHelper";

export default function TutorialNavigationMapResult({ route, navigation }) {
  const { rate, pitch } = route.params;

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => true
    );

    let timeoutId;

    const TutorialNavigationDestinationMapTTS = () => {
      speakWithOptions(
        "지도가 뜨면서 음성으로 안내해줍니다. " +
          "현재 위치에서 목적지까지 거리는 2533미터, 예상 소요시간은 34분입니다. " +
          "안내를 시작하겠습니다. " +
          "이후 객체 인식모드로 전환하면서 경로 안내를 같이 진행합니다. " +
          "길 찾기의 경우 예상 시간이 도보로 35분 이하인 경우만 지원합니다.",
        { rate, pitch }
      );

      const delay = 22500 * (rate < 1 ? 1 + (1 - rate) : 1 / (1 + (rate - 1)));
      timeoutId = setTimeout(() => {
        navigation.navigate("TutorialSetting", { rate, pitch });
      }, delay);
    };

    TutorialNavigationDestinationMapTTS();

    return () => {
      backHandler.remove();
      clearTimeout(timeoutId);
      stopSpeech();
    };
  }, [navigation, rate, pitch]);

  return (
    <View style={backGround.main}>
      <Image
        source={require("../../../assets/images/NavigationMap.jpg")}
        style={image.full}
      />
    </View>
  );
}
