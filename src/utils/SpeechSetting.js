import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Speech from "expo-speech";
import * as SecureStore from "expo-secure-store";
import { text } from "../styles/Text";
import { LoadSpeechInfo } from "./LoadSpeechInfo";
import AdjustControl from "../components/AdjustControl";
import Constants from "expo-constants";

const API_BASE_URL = Constants.expoConfig.extra.Speech_API_BASE_URL;

export default function SpeechSetting({
  onSaveComplete,
  rateChange,
  pitchChange,
}) {
  const [rate, setRate] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);

  const adjustValue = (value, delta, min = 0.5, max = 2.0) =>
    Math.min(Math.max(Math.round((value + delta) * 10) / 10, min), max);

  const testSpeech = () => {
    Speech.speak("음성테스트 진행중입니다.", { rate, pitch });
  };

  const saveSpeech = async () => {
    const deviceId = await SecureStore.getItemAsync("deviceId");
    const response = await fetch(`${API_BASE_URL}/setting/speech`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deviceId, rate, pitch }),
    });

    if (response.ok) {
      Speech.speak(`저장 완료. 속도: ${rate}, 높낮이: ${pitch}`);
      rateChange(rate);
      pitchChange(pitch);
      onSaveComplete?.(rate, pitch);
    } else {
      Speech.speak("저장 실패");
      console.error(response);
    }
  };

  useEffect(() => {
    LoadSpeechInfo(setRate, setPitch);
  }, []);

  return (
    <View
      style={{ flex: 1, flexDirection: "column", backgroundColor: "#121212" }}
    >
      <View style={styles.header}>
        <Feather name="volume-2" size={70} color="#FF8C42" />
        <Text style={text.header}>음성 설정</Text>
      </View>

      <View style={styles.section}>
        <TouchableOpacity style={styles.mainButton} onPress={testSpeech}>
          <Text style={styles.mainButtonText}>테스트 하기</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.control}>
        <AdjustControl
          label="속도"
          value={rate}
          onIncrease={() => setRate(adjustValue(rate, +0.1))}
          onDecrease={() => setRate(adjustValue(rate, -0.1))}
        />
      </View>

      <View style={styles.control}>
        <AdjustControl
          label="높낮이"
          value={pitch}
          onIncrease={() => setPitch(adjustValue(pitch, +0.1))}
          onDecrease={() => setPitch(adjustValue(pitch, -0.1))}
        />
      </View>

      <View style={styles.saveWrapper}>
        <TouchableOpacity style={styles.mainButton} onPress={saveSpeech}>
          <Text style={styles.mainButtonText}>저장</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flex: 3,
    justifyContent: "center",
    alignItems: "center",
  },
  section: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  control: {
    flex: 2,
    justifyContent: "center",
    paddingHorizontal: 20,
  },

  saveWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 30,
  },
  mainButton: {
    backgroundColor: "#4FC3F7",
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
  },
  mainButtonText: {
    fontSize: 20,
    color: "#fff",
    fontWeight: "bold",
  },
});
