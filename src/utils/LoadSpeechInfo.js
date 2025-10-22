import * as SecureStore from "expo-secure-store";
import * as Speech from "expo-speech";
import Constants from "expo-constants";

const API_BASE_URL = Constants.expoConfig.extra.Speech_API_BASE_URL;

export const LoadSpeechInfo = async (setRate, setPitch) => {
  const deviceId = await SecureStore.getItemAsync("deviceId");
  if (!deviceId) {
    Speech.speak("디바이스 아이디를 찾을 수 없습니다.");
    return;
  }

  const url = `${API_BASE_URL}/setting/speech?device_id=${encodeURIComponent(
    deviceId
  )}`;

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (response.ok) {
      const { rate, pitch } = await response.json();
      setRate(rate);
      setPitch(pitch);
    } else {
      Speech.speak("음성 정보 불러오기 실패");
    }
  } catch (error) {
    Speech.speak("서버에 연결 할 수 없습니다.");
    console.error(error);
  }
};
