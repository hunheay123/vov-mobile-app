// C:\VOV_STT\src\screens\start\StartSpeechSetting.js
import React, { useEffect, useRef, useState } from "react";
import { StyleSheet } from "react-native";
import * as Speech from "expo-speech";
import { useIsFocused } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import SpeechSetting from "../../utils/SpeechSetting";
// import 변경
import { useAutoSTT, resetSTTLock } from '@services/stt/useAutoSTT';  // 수정된 위치


const ENDPOINT = "http://3.37.7.103:5012/stt";
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const round1 = (v) => Math.round(v * 10) / 10;

export default function StartSpeechSetting({ navigation }) {
  const isFocused = useIsFocused();

  const [rate, setRate] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);
  const [sttReady, setSttReady] = useState(false);
  const [lock, setLock] = useState(false);

  // 우리가 말한 TTS가 STT에 다시 잡히는 걸 막는 억제 타이머
  const suppressUntilRef = useRef(0);

  useEffect(() => {
    resetSTTLock?.();
  }, []);

  const speakQueue = async (lines, opt) => {
    for (const line of lines) {
      await new Promise((resolve) => {
        Speech.speak(line, {
          ...opt,
          onDone: resolve,
          onStopped: resolve,
          onError: resolve,
        });
      });
      await new Promise((r) => setTimeout(r, 80));
    }
  };

  const speakSafely = async (text, opt) => {
    const now = Date.now();
    // 재생 중 + 꼬리 조금 더 억제
    suppressUntilRef.current = now + 1600;
    await new Promise((resolve) => {
      Speech.speak(text, {
        ...opt,
        onDone: resolve,
        onStopped: resolve,
        onError: resolve,
      });
    });
    suppressUntilRef.current = Date.now() + 400;
  };

  useEffect(() => {
    if (!isFocused) {
      setSttReady(false);
      try { Speech.stop(); } catch {}
      return;
    }

    (async () => {
      try { Speech.stop(); } catch {}
      setSttReady(false);

      const opt = { language: "ko-KR", rate: 1.2 };
      const lines = [
        "음성 설정 화면입니다.",
        "속도와 높낮이 조절이 가능합니다.",
        "속도 업 또는 속도 다운으로 조절할 수 있습니다.",
        "높낮이 업 또는 높낮이 다운으로 조절할 수 있습니다.",
        "테스트라고 말씀하시면 음성 테스트가 가능합니다.",
        "저장이라고 말씀하시면 설정이 저장됩니다.",
      ];

      await speakQueue(lines, opt);
      // 안내 끝나고 잠깐 후에만 STT 허용
      setTimeout(() => setSttReady(true), 150);
    })();

    return () => {
      setSttReady(false);
      try { Speech.stop(); } catch {}
    };
  }, [isFocused]);

  const normalize = (s) => {
    if (!s) return "";
    let t = s.toLowerCase();
    t = t.replace(/[.,!?~\s]/g, "");
    return t
      .replace(/숙도/g, "속도")
      .replace(/신가|진가/g, "증가")
      .replace(/없/g, "업")
      .replace(/낮이|높이/g, "높낮이")
      .replace(/피췌|피치/g, "피치")
      .replace(/초장/g, "저장");
  };

  const saysAny = (t, list) => list.some((kw) => t.includes(kw));

  // 훅/서버가 흘리는 안내 문구를 무시하기 위한 필터
  const isSystemPrompt = (norm) =>
    !norm ? false :
    norm.includes("다시말씀해주세요") ||
    norm.includes("지금말씀하세요") ||
    norm.includes("인식오류입니다다시말씀해주세요");

  useAutoSTT({
    endpoint: ENDPOINT,
    enabled: isFocused && sttReady && !lock,
    mode: "prompt",
    segmentMs: 5000,

    // 큐는 효과음만(멘트는 우리가 별도로 안내함)
    useCue: true,
    cueChime: true,
    cueSpeak: false,

    // ❗ 훅의 재프롬프트 TTS를 끕니다(문제의 원인)
    listenTimeoutMs: 5500,
    noResultText: "",

    onResult: async ({ text }) => {
      if (!text) return;

      // 우리가 방금 말한 TTS 꼬리 에코는 무시
      if (Date.now() < suppressUntilRef.current) {
        console.log("⏸️ suppress 중 결과 무시:", text);
        return;
      }

      const raw = text.trim();
      const norm = normalize(raw);

      // 훅/서버가 흘린 시스템 프롬프트 텍스트도 즉시 무시
      if (isSystemPrompt(norm)) {
        console.log("⏭️ 시스템 안내 문구 무시:", raw);
        return;
      }

      console.log("✅ [STT 결과]:", raw, "=>", norm);

      setLock(true);
      try { Speech.stop(); } catch {}

      const speedUp   = ["속도증가","속도업","속도올려","더빨리","속도빨리","빨리","업","up","increase"];
      const speedDown = ["속도감소","속도다운","속도내려","더천천히","속도천천히","천천히","다운","down","decrease"];
      const pitchUp   = ["높낮이증가","높낮이업","높낮이올려","피치증가","피치업","톤업"];
      const pitchDown = ["높낮이감소","높낮이다운","높낮이내려","피치감소","피치다운","톤다운"];

      if (saysAny(norm, speedUp)) {
        const nr = round1(clamp(rate + 0.1, 0.5, 2.0));
        setRate(nr);
        await speakSafely(`속도 ${nr}로 설정했습니다.`, { language: "ko-KR" });

      } else if (saysAny(norm, speedDown)) {
        const nr = round1(clamp(rate - 0.1, 0.5, 2.0));
        setRate(nr);
        await speakSafely(`속도 ${nr}로 설정했습니다.`, { language: "ko-KR" });

      } else if (saysAny(norm, pitchUp)) {
        const np = round1(clamp(pitch + 0.1, 0.5, 2.0));
        setPitch(np);
        await speakSafely(`높낮이 ${np}로 설정했습니다.`, { language: "ko-KR" });

      } else if (saysAny(norm, pitchDown)) {
        const np = round1(clamp(pitch - 0.1, 0.5, 2.0));
        setPitch(np);
        await speakSafely(`높낮이 ${np}로 설정했습니다.`, { language: "ko-KR" });

      } else if (norm.includes("테스트") || norm.includes("시험") || norm.includes("재생")) {
        await speakSafely("음성 테스트를 진행합니다.", { language: "ko-KR", rate, pitch });

      } else if (norm.includes("저장") || norm.includes("완료") || norm.includes("확인")) {
        await onSaveComplete(rate, pitch, true); // 즉시 저장 & 이동

      } else if (norm.includes("뒤로") || norm.includes("이전") || norm.includes("취소")) {
        navigation.goBack();
      }

      setTimeout(() => setLock(false), 500);
    },

    onError: (err) => {
      console.log("🛑 [STT error]:", err?.message ?? err);
    },
  });

  const onSaveComplete = async (changeRate, changePitch, direct = false) => {
    try {
      await AsyncStorage.setItem("@speech_rate", String(changeRate));
      await AsyncStorage.setItem("@speech_pitch", String(changePitch));

      // 서버에 저장 요청 (실패해도 화면 흐름 유지)
      try {
        const res = await fetch("http://3.37.7.103:5012/setting/speech", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rate: changeRate, pitch: changePitch }),
        });
        const body = await res.text();
        console.log("📡 서버 응답:", res.status, body);
      } catch (e) {
        console.warn("⚠️ 서버 전송 실패:", e);
      }

      if (direct) {
        navigation.replace("Tutorial");
        return;
      }

      const delayMs =
        8000 * (changeRate < 1 ? 1 + (1 - changeRate) : 1 / (1 + (changeRate - 1)));

      await speakSafely(
        "설정을 저장했습니다. 이후 설정 화면에서 다시 조정할 수 있습니다. 튜토리얼로 넘어갑니다.",
        { language: "ko-KR", rate: changeRate, pitch: changePitch }
      );

      setTimeout(() => navigation.replace("Tutorial"), delayMs);
    } catch (e) {
      console.warn("저장 실패:", e);
      await speakSafely("저장에 실패했습니다. 다시 시도해 주세요.", { language: "ko-KR" });
    }
  };

  return (
    <SpeechSetting
      onSaveComplete={onSaveComplete}
      rateChange={setRate}
      pitchChange={setPitch}
    />
  );
}

const styles = StyleSheet.create({});
