// screens/setting/SettingScreen.js
import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, Linking } from "react-native";
import { useNavigation, useIsFocused } from "@react-navigation/native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import Feather from "@expo/vector-icons/Feather";
import { backGround } from "../../styles/BackGround";
import { button } from "../../styles/Button";
import { text } from "../../styles/Text";
import { useSpeakOnFocus } from "../../hooks/setting/useSpeakOnFocus";
import SettingItem from "../../components/SettingItem";
import * as Speech from "expo-speech";
import { useAutoSTT, resetSTTLock } from '@services/stt/useAutoSTT';

const STT_ENDPOINT = "http://3.37.7.103:5012/stt";

const TTS_INTRO =
  "설정 화면입니다. 튜토리얼, 음성 설정, 즐겨찾기, 또는 객체, 글자, 길 찾기 중 원하시는 항목을 말씀해 주세요.";

const SettingScreen = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();

  // 접근성 일관성 유지 (겹침 방지로 아래 effect에서 즉시 stop 호출)
  useSpeakOnFocus(navigation, "설정");

  const [sttOn, setSttOn] = useState(false);
  const suppressUntilRef = useRef(0);
  const lastIntentRef = useRef({ key: "", at: 0 });

  // STT 전역 락 초기화
  useEffect(() => {
    try { resetSTTLock?.(); } catch {}
  }, []);

  // ===== 유틸: TTS 안전 대기 =====
  const speakAndWait = async (utterance) => {
    try { await Speech.stop(); } catch {}
    await new Promise((resolve) => {
      let resolved = false;
      const done = () => {
        if (!resolved) { resolved = true; resolve(); }
      };
      Speech.speak(utterance, {
        language: "ko-KR",
        rate: 1.08,
        onDone: done,
        onStopped: done,
        onError: done,
      });
      const poll = async () => {
        if (resolved) return;
        try {
          const speaking = await Speech.isSpeakingAsync();
          if (!speaking) done(); else setTimeout(poll, 180);
        } catch { done(); }
      };
      setTimeout(poll, 200);
    });
  };

  // ===== 유틸: 문자열 정규화 & 퍼지 매칭 =====
  const normalize = (s) =>
    (s || "")
      .toLowerCase()
      .replace(/[.,!?~·'"\-_/\\()[\]{}:;@#%^&*+=|<>`]/g, "")
      .replace(/\s+/g, "");

  // 간단한 레벤슈타인 (길이 짧아 비용 영향 적음)
  const levenshtein = (a, b) => {
    const m = a.length, n = b.length;
    if (m === 0) return n;
    if (n === 0) return m;
    const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,       // 삭제
          dp[i][j - 1] + 1,       // 삽입
          dp[i - 1][j - 1] + cost // 치환
        );
      }
    }
    return dp[m][n];
  };

  const includesAny = (s, list) => list.some(v => s.includes(v));
  const fuzzyEq = (s, target, th = 2) => levenshtein(s, target) <= th;

  // “튜토리얼” 흔한 오인식 흡수(로그 기반 패턴 + 퍼지)
  const isTutorialLike = (s) => {
    const n = normalize(s);
    const variants = [
      "튜토리얼","튜토","튜토리",
      "투토리얼","투토리","튜토렬",
      "기토리에","트토리","최토리","쥬토리","튜토리여","튜토리얄","튜토리열"
    ];
    if (includesAny(n, variants)) return true;
    // 영어로 들어올 수도 있음
    if (n.includes("tutorial")) return true;
    // 퍼지: 핵심 형태와의 거리
    if (fuzzyEq(n, "튜토리얼", 3)) return true;
    if (fuzzyEq(n, "tutorial", 3)) return true;
    // 부분 포함 퍼지
    const cores = ["튜토", "토리얼"];
    if (cores.some(core => n.includes(core))) return true;
    return false;
  };

  const isSpeechSettingLike = (s) => {
    const n = normalize(s);
    return (
      includesAny(n, ["음성설정","음성세팅","보이스설정","보이스세팅","스피치","speech","voice"]) ||
      (n.includes("음성") && n.includes("설정"))
    );
  };

  const isFavoritesLike = (s) => {
    const n = normalize(s);
    return includesAny(n, ["즐겨찾기","즐겨","favorite","favorites","북마크","자주가는곳"]);
  };

  const isObjectLike = (s) => {
    const n = normalize(s);
    return includesAny(n, ["객체","오브젝트","object"]);
  };

  const isOCRLike = (s) => {
    const n = normalize(s);
    return includesAny(n, ["글자","글자인식","문자인식","ocr","텍스트"]);
  };

  const isNavigationLike = (s) => {
    const n = normalize(s);
    return includesAny(n, ["길찾기","네비","내비","길","navigation","route","경로"]);
  };

  const go = async (route, label, replace = false, intentKey = "") => {
    // 중복 의도 연속 트리거 방지(1.2초)
    const now = Date.now();
    if (lastIntentRef.current.key === intentKey && now - lastIntentRef.current.at < 1200) {
      return;
    }
    lastIntentRef.current = { key: intentKey, at: now };

    setSttOn(false);
    try { await Speech.stop(); } catch {}
    await speakAndWait(`${label}로 이동합니다.`);
    if (replace) navigation.replace(route);
    else navigation.navigate(route);
    // 화면 이동 후 에코 무시(짧게)
    suppressUntilRef.current = Date.now() + 600;
    setTimeout(() => setSttOn(true), 300); // 다음 화면에서도 STT가 필요한 경우 대비
  };

  // 화면 포커스 시: 모든 음성 중단 → 안내 멘트 재생 완료까지 대기 → STT ON
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!isFocused) {
        setSttOn(false);
        try { await Speech.stop(); } catch {}
        return;
      }
      setSttOn(false);
      await speakAndWait(TTS_INTRO);
      if (cancelled) return;
      // 안내 직후 에코가 들어오는 구간을 좀더 여유있게
      suppressUntilRef.current = Date.now() + 900;
      setSttOn(true);
    })();

    return () => {
      cancelled = true;
      setSttOn(false);
      try { Speech.stop(); } catch {}
    };
  }, [isFocused]);

  useAutoSTT({
    endpoint: STT_ENDPOINT,
    segmentMs: 5500,          // 살짝 줄여 반응성 개선
    enabled: isFocused && sttOn,
    mode: "prompt",
    useCue: true,
    cueChime: true,
    cueSpeak: false,
    listenTimeoutMs: 9000,
    noResultText: "",

    onResult: async ({ text }) => {
      const raw = (text || "").trim();
      if (!raw) return;

      // 안내 직후 에코 무시
      if (Date.now() < suppressUntilRef.current) {
        console.log("⏸️ suppress(에코) skip:", raw);
        return;
      }

      const n = normalize(raw);
      console.log("🎤 인식:", raw);

      // 너무 짧은 토큰/잡음 무시
      if (n.length <= 1) return;

      // 의도 판별
      if (isTutorialLike(raw)) return go("Tutorial", "튜토리얼", true, "tutorial");
      if (isSpeechSettingLike(raw)) return go("SettingSpeech", "음성 설정", false, "speech");
      if (isFavoritesLike(raw)) return go("Favorites", "즐겨찾기", false, "favorites");
      if (isObjectLike(raw)) return go("Home", "객체 인식", false, "object");
      if (isOCRLike(raw)) return go("OCR", "글자 인식", false, "ocr");
      if (isNavigationLike(raw)) return go("Navigation", "길 찾기", false, "nav");

      // 매칭 실패 → 안내 후 STT 재개(에코 방지용 대기)
      setSttOn(false);
      await speakAndWait("이해하지 못했습니다. 튜토리얼, 음성 설정, 즐겨찾기 중에서 말씀해 주세요.");
      suppressUntilRef.current = Date.now() + 600;
      setSttOn(true);
    },

    onError: (err) => {
      console.log("🛑 [Setting STT error]:", err?.message ?? err);
      setSttOn(false);
      setTimeout(() => setSttOn(true), 700);
    },
  });

  const menuItems = [
    {
      label: "튜토리얼",
      icon: <MaterialCommunityIcons name="help-circle-outline" size={60} color="#fff" />,
      onPress: () => go("Tutorial", "튜토리얼", true, "tutorial"),
    },
    {
      label: "음성 설정",
      icon: <Feather name="volume-2" size={60} color="#fff" />,
      onPress: () => go("SettingSpeech", "음성 설정", false, "speech"),
    },
    {
      label: "즐겨찾는 장소",
      icon: <MaterialCommunityIcons name="star-outline" size={60} color="#fff" />,
      onPress: () => go("Favorites", "즐겨찾기", false, "favorites"),
    },
    {
      label: "문의 연락처",
      icon: <MaterialCommunityIcons name="instagram" size={60} color="#fff" />,
      onPress: () => Linking.openURL("https://www.instagram.com/vovproject_dd/"),
    },
  ];

  return (
    <View style={{ flex: 1, flexDirection: "column" }}>
      <View
        style={[
          backGround.main,
          { paddingHorizontal: 15, paddingTop: 30, justifyContent: "center" },
        ]}
      >
        <View style={styles.row}>
          <View style={styles.iconContainer}>
            <Feather name="settings" size={70} color="#FF8C42" />
          </View>
          <View style={styles.textContainer}>
            <Text style={text.header}>설정</Text>
          </View>
        </View>
      </View>

      {menuItems.map((item, index) => (
        <SettingItem
          key={index}
          icon={item.icon}
          label={item.label}
          onPress={item.onPress}
          styles={{
            ...styles,
            button: [button.blackButton, { justifyContent: "center" }],
          }}
        />
      ))}
    </View>
  );
};

export default SettingScreen;

export const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  iconContainer: { flex: 1, justifyContent: "center", alignItems: "flex-start", paddingLeft: 15 },
  textContainer: { flex: 3, justifyContent: "center" },
  text: { fontSize: 45, color: "#FFFFFF", textAlign: "center" },
});
