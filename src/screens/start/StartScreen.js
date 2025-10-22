import React, { useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { backGround } from "../../styles/BackGround";
import { authenticateDevice } from "../../utils/auth/AuthenticateDevice";
import { speakLines, speakWithOptions } from "../../utils/speechHelper";

export default function StartScreen({ navigation }) {
  const startSpeech = () => {
    speakLines([
      "안녕하십니까.",
      "시각장애인을 위한 앱 V o V입니다.",
      "앱을 시작하시려면 하단의 시작 버튼을 누르거나, 음성으로 시작! 이라고 말씀해 주세요.",
    ]);
  };

  const nextButton = async () => {
    try {
      await authenticateDevice();
      speakWithOptions("음성 설정으로 넘어갑니다.");
      navigation.navigate("StartSpeechSetting");
    } catch (err) {
      console.error("Device Auth Error:", err);
      speakWithOptions(
        "오류가 발생했습니다. 네트워크를 확인해 주시기 바랍니다."
      );
    }
  };

  useEffect(() => {
    startSpeech();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.mainText}>Vision Of Vision</Text>

      <TouchableOpacity style={styles.button} onPress={nextButton}>
        <Text style={styles.buttonText}>시작</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...backGround.main,
    alignItems: "center",
    justifyContent: "center",
  },
  mainText: {
    fontSize: 90,
    color: "#FFFFFF",
    textAlign: "center",
  },
  button: {
    backgroundColor: "#4FC3F7",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginHorizontal: 6,
  },
  buttonText: {
    fontSize: 30,
    color: "#FFFFFF",
    textAlign: "center",
  },
});
