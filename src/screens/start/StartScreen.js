// C:\VOV_STT\src\screens\start\StartScreen.js
import React, { useEffect, useState, useRef } from "react";
import * as Speech from "expo-speech";
import { backGround } from "../../styles/BackGround";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useIsFocused } from "@react-navigation/native";
// import 변경
import { useAutoSTT } from '@services/stt/useAutoSTT';  // 수정된 위치

const USE_MOCK_BACKEND = true;
const STT_ENDPOINT = "http://3.37.7.103:5012/stt";

export default function StartScreen({ navigation }) {
  const isFocused = useIsFocused();

  // 인트로 멘트 종료 후에만 듣기
  const [canListen, setCanListen] = useState(false);
  // “시작” 다중 처리 방지
  const handledRef = useRef(false);

  const speakIntro = () => {
    console.log("📢 TTS 안내 시작");
    try { Speech.stop(); } catch {}
    Speech.speak("안녕하십니까.", { language: "ko-KR", rate: 1.2 });
    Speech.speak("시각장애인을 위한 앱 V O V 입니다.", { language: "ko-KR", rate: 1.2 });
    Speech.speak(
      "앱을 시작하시려면 하단의 시작 버튼을 누르거나, 음성으로 시작이라고 말씀해 주세요.",
      {
        language: "ko-KR",
        rate: 1.2,
        onDone: () => setCanListen(true), // 인트로 끝나고 청취 허용
      }
    );
  };

  // 결과 문자열 정리(안내 문구 제거 후 '시작'만 판단)
  const normalize = (s = "") =>
    s
      .replace(/지금\s*말씀하세요\.?/g, "")
      .replace(/다시\s*말씀해\s*주세요\.?/g, "")
      .replace(/[.,!?~]/g, "")
      .trim();

  // useAutoSTT 핸들(외부 stop 위해 반환값 사용)
  const stt = useAutoSTT({
    endpoint: STT_ENDPOINT,
    enabled: isFocused && canListen,
    mode: "prompt",
    segmentMs: 5500,

    // 프롬프트는 효과음만, 추가 멘트는 안 함(인트로 멘트로 충분)
    useCue: true,
    cueChime: true,
    cueSpeak: false,
    cueText: "말씀하세요.",

    // ❗ “인식 오류입니다 …” 같은 재프롬프트 TTS를 완전히 비활성화
    listenTimeoutMs: 6000,
    retryOnNoResult: false,
    noResultText: "",

    onResult: async ({ text }) => {
      if (!text) return;

      const raw = text.trim();
      const norm = normalize(raw);
      console.log("✅ [StartScreen STT]:", raw, "=>", norm);

      if (handledRef.current) return;

      if (norm.includes("시작")) {
        handledRef.current = true;

        // 더 이상 듣지 않게 즉시 비활성화 및 정리
        setCanListen(false);
        try { await stt?.stop?.(); } catch {}

        // 안내 멘트 겹침 방지
        try { Speech.stop(); } catch {}
        Speech.speak("음성 설정으로 넘어갑니다.", { language: "ko-KR", rate: 1.2 });

        console.log("🧭 navigate → StartSpeechSetting");
        navigation.navigate("StartSpeechSetting");
      }
    },

    onError: (err) => {
      console.log("🛑 Start STT error:", err?.message ?? err);
    },
  });

  const goNextByButton = async () => {
    handledRef.current = true;
    setCanListen(false);
    try { await stt?.stop?.(); } catch {}
    try { Speech.stop(); } catch {}
    Speech.speak("음성 설정으로 넘어갑니다.", { language: "ko-KR", rate: 1.2 });
    console.log("🧭 navigate → StartSpeechSetting (button)");
    navigation.navigate("StartSpeechSetting");
  };

  useEffect(() => {
    if (isFocused) {
      handledRef.current = false;
      setCanListen(false);
      speakIntro();
    }
    return () => {
      setCanListen(false);
      try { Speech.stop(); } catch {}
      (async () => { try { await stt?.stop?.(); } catch {} })();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFocused]);

  return (
    <View style={[backGround.main, { alignItems: "center", justifyContent: "center" }]}>
      <Text style={styles.mainText}>Vision Of Vision</Text>

      <TouchableOpacity
        style={styles.nextButton}
        onPress={goNextByButton}
        accessibilityLabel="시작"
        accessibilityHint="음성 설정 화면으로 이동합니다."
      >
        <Text style={styles.skipText}>시작</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  mainText: { fontSize: 90, color: "#FFFFFF", textAlign: "center" },
  nextButton: {
    backgroundColor: "#4FC3F7",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginHorizontal: 6,
    marginTop: 24,
  },
  skipText: { fontSize: 30, color: "#FFFFFF", textAlign: "center" },
});
