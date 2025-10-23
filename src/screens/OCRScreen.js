// C:\VOV_STT\src\screens\OCRScreen.js
import React, { useState, useRef, useEffect } from 'react';
import { View, Text, Button, StyleSheet, TouchableOpacity } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useIsFocused } from '@react-navigation/native';
import * as Speech from 'expo-speech';
import { useAutoSTT } from '@services/stt/useAutoSTT';  // 상대경로 기준

const STT_ENDPOINT = 'http://3.37.7.103:5012/stt';

export default function OCRScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const isFocused = useIsFocused();

  const cameraRef = useRef(null);
  const [disabled, setDisabled] = useState(false);  // 촬영 버튼 중복 방지
  const shootLockRef = useRef(0);                   // 음성 촬영 디바운스

  // STT on/off 제어
  const [sttOn, setSttOn] = useState(false);        // ✅ 진입 시에는 꺼진 상태
  const suppressUntilRef = useRef(0);               // TTS 에코 억제 타임스탬프

  // ─────────────────────────────────────
  // 화면 포커스 시 안내 멘트 → 끝나면 STT 켜기
  useEffect(() => {
    if (!isFocused) {
      setSttOn(false);
      try { Speech.stop(); } catch {}
      return;
    }

    // 진입 시 STT는 꺼둔다
    setSttOn(false);

    // 안내 멘트: 이 동안엔 음성 수집 안 함
    const speakIntro = () => {
      const now = Date.now();
      suppressUntilRef.current = now + 1800;   // 말하는 동안 + 약간 꼬리 억제
      Speech.speak('시작이라고 말씀하시면 글자 인식을 진행합니다.', {
        language: 'ko-KR',
        rate: 1.2,
        onDone: () => {
          suppressUntilRef.current = Date.now() + 400;
          // 멘트가 끝난 뒤에만 STT 활성화
          setTimeout(() => setSttOn(true), 150);
        },
        onStopped: () => {
          suppressUntilRef.current = Date.now() + 400;
          setTimeout(() => setSttOn(true), 150);
        },
        onError: () => {
          suppressUntilRef.current = Date.now() + 400;
          setTimeout(() => setSttOn(true), 150);
        },
      });
    };

    try { Speech.stop(); } catch {}
    speakIntro();

    return () => {
      setSttOn(false);
      try { Speech.stop(); } catch {}
    };
  }, [isFocused]);

  // 간단 정규화/오인식 보정
  const normalize = (s = '') =>
    s.toLowerCase()
      .replace(/[\s.,!?~]/g, '')
      .replace(/오\s*씨\s*알/g, '오씨알')   // 띄어 읽힘 보정
      .replace(/시장/g, '시작')            // '시장'→'시작'
      .replace(/캡쳐/g, '캡처')            // 표기 통일
      .replace(/찍어줘/g, '찍어');        // 변형 통일

  const includesAny = (t, arr) => arr.some(k => t.includes(k));

  // 촬영 트리거(디바운스)
  const takePictureDebounced = () => {
    const now = Date.now();
    if (now < shootLockRef.current) return;
    shootLockRef.current = now + 3000; // 3초
    void takePicture();
  };

  // ─────────────────────────────────────
  // STT: 화면 포커스 + sttOn일 때만 청취
  const stt = useAutoSTT({
    endpoint: STT_ENDPOINT,
    enabled: isFocused && sttOn,
    mode: 'prompt',
    segmentMs: 5000,
    useCue: true,
    cueChime: true,
    cueSpeak: false,
    listenTimeoutMs: 6500,
    noResultText: '',

    onResult: ({ text }) => {
      if (!text) return;

      // TTS 에코 억제 구간이면 버림
      if (Date.now() < suppressUntilRef.current) {
        console.log('⏸️ suppress 중(에코무시):', text);
        return;
      }

      const raw = text.trim();
      const norm = normalize(raw);
      console.log('🎤 인식:', raw, '=>', norm);

      // ✅ “시작”이라고 말하면 촬영 시작
      if (norm.includes('시작')) {
        // STT 중단 후 바로 촬영 (takePicture 내부에서 진행 멘트 TTS)
        setSttOn(false);
        takePictureDebounced();
        return;
      }

      // 화면 이동
      if (norm.includes('객체')) {
        try { Speech.stop(); } catch {}
        Speech.speak('객체 인식으로 이동합니다.', { language: 'ko-KR' });
        navigation.navigate('Home');
        return;
      }
      if (includesAny(norm, ['길', '길찾기', '네비', '네비게이션', 'navigation'])) {
        try { Speech.stop(); } catch {}
        Speech.speak('길 찾기로 이동합니다.', { language: 'ko-KR' });
        navigation.navigate('Navigation');
        return;
      }
      if (includesAny(norm, ['설정', 'setting', 'settings'])) {
        try { Speech.stop(); } catch {}
        Speech.speak('설정으로 이동합니다.', { language: 'ko-KR' });
        navigation.navigate('Setting');
        return;
      }

      // 촬영 관련 다른 표현들도 허용
      if (includesAny(norm, ['촬영', '캡처', '찍어', '오씨알', 'ocr'])) {
        setSttOn(false);
        takePictureDebounced();
      }
    },

    onError: (err) => {
      console.log('🛑 [OCR STT error]:', err?.message ?? err);
    },
  });

  // ─────────────────────────────────────
  // 촬영 + 업로드 + 결과 TTS (전체 과정에서 STT OFF)
  const takePicture = async () => {
    if (disabled) return;
    console.log('OCR 시작');

    setDisabled(true);
    setSttOn(false); // 전체 OCR 플로우 동안 STT 끔
    suppressUntilRef.current = Date.now() + 2000; // 시작 멘트 에코 억제

    // 시작 안내(TTS 중에도 STT OFF 유지, 끝나도 자동 재개 안 함 — 업로드 결과 후 재개)
    try { Speech.stop(); } catch {}
    Speech.speak('글자 인식을 진행합니다. 잠시만 기다려 주세요.', { language: 'ko-KR' });

    // 촬영
    let photo = null;
    try {
      if (cameraRef.current) {
        photo = await cameraRef.current.takePictureAsync({ base64: false });
        console.log(`[${new Date().toISOString()}] 📤 전송 시작`);
      }
    } catch (e) {
      console.warn('📸 촬영 실패:', e);
      setDisabled(false);
      Speech.speak('촬영에 실패했습니다. 다시 시도해 주세요.', { language: 'ko-KR' });
      // 실패 시 STT 재개
      setTimeout(() => setSttOn(true), 300);
      return;
    }

    if (!photo) {
      setDisabled(false);
      Speech.speak('촬영에 실패했습니다. 다시 시도해 주세요.', { language: 'ko-KR' });
      setTimeout(() => setSttOn(true), 300);
      return;
    }

    // 업로드
    const formData = new FormData();
    formData.append('image', {
      uri: photo.uri,
      name: 'OCR.jpg',
      type: 'image/jpeg',
    });

    try {
      const response = await fetch('http://3.37.7.103:5002/ocr/image', {
        method: 'POST',
        body: formData,
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.ok) {
        const result = await response.json();
        console.log(`[${new Date().toISOString()}] 사진 전송 성공:`, result);

        const speakMsg =
          result.translated_text ||
          result.text ||
          '인식된 글자가 없습니다. 다시 시도해 주세요.';

        // 결과 읽어주기 (읽는 동안 STT는 계속 꺼짐)
        const now = Date.now();
        suppressUntilRef.current = now + 1600;
        Speech.speak(String(speakMsg), {
          language: 'ko-KR',
          onDone: () => setTimeout(() => setSttOn(true), 150),
          onStopped: () => setTimeout(() => setSttOn(true), 150),
          onError: () => setTimeout(() => setSttOn(true), 150),
        });
      } else {
        const errText = await response.text();
        console.warn('서버 응답 실패:', response.status, errText);
        Speech.speak('오류가 발생했습니다. 글자 인식에 실패했습니다.', { language: 'ko-KR' });
        setTimeout(() => setSttOn(true), 300);
      }
    } catch (error) {
      console.error('OCR 업로드 실패:', error);
      Speech.speak('네트워크 오류로 글자 인식에 실패했습니다.', { language: 'ko-KR' });
      setTimeout(() => setSttOn(true), 300);
    } finally {
      setDisabled(false);
    }
  };

  // 권한 처리
  if (!permission) return <View />;
  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>카메라 권한이 필요합니다.</Text>
        <Button onPress={requestPermission} title="권한 허용" />
      </View>
    );
  }

  // UI
  return (
    <View style={styles.container}>
      {isFocused ? (
        <>
          <CameraView style={styles.camera} facing="back" ref={cameraRef} />
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, disabled && { opacity: 0.6 }]}
              onPress={() => {
                // 버튼으로도 촬영 가능 (버튼 누르면 STT 끄고 촬영)
                setSttOn(false);
                takePictureDebounced();
              }}
              disabled={disabled}
            >
              <Text style={styles.text}>글자 인식</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <View style={styles.camera} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center' },
  message: { textAlign: 'center', paddingBottom: 10 },
  camera: { flex: 1 },
  buttonContainer: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  button: {
    backgroundColor: '#1e90ff',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  text: { fontSize: 24, fontWeight: 'bold', color: 'black' },
});
