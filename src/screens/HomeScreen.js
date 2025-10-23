// src/screens/tutorial/HomeScreen.js
import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Text, TextInput, TouchableOpacity } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useIsFocused } from '@react-navigation/native';
import io from 'socket.io-client';
import * as Speech from 'expo-speech';
import { useAutoSTT } from '@services/stt/useAutoSTT';  // STT 추가 (별칭 미설정이면 상대경로로 바꾸세요)

const { width: previewWidth, height: previewHeight } = Dimensions.get('window');
const SERVER_URL   = 'http://3.37.7.103:5000';       // YOLO 서버
const STT_ENDPOINT = 'http://3.37.7.103:5012/stt';   // STT 서버

export default function HomeScreen({ navigation }) {
  const cameraRef = useRef(null);
  const socketRef = useRef(null);
  const isFocused = useIsFocused();
  const [permission, requestPermission] = useCameraPermissions();

  // YOLO/시각화
  const [detections, setDetections] = useState([]);
  const [photoSize, setPhotoSize] = useState({ width: 1, height: 1 });
  const [frameReady, setFrameReady] = useState(true);
  const [classNames, setClassNames] = useState([]);

  // 타깃 찾기
  const [targetInput, setTargetInput] = useState('');
  const [targetClass, setTargetClass] = useState(''); // "" = 일반 모드

  // 안내 음성 on/off (객체 설명)
  const [announceOn, setAnnounceOn] = useState(true);

  // TTS 진행중 플래그
  const ttsSpeakingRef = useRef(false);
  const speakSafe = (text, opt = {}, after) => {
    try { Speech.stop(); } catch {}
    ttsSpeakingRef.current = true;
    Speech.speak(text, {
      ...opt,
      onDone:  () => { ttsSpeakingRef.current = false; after?.(); },
      onStopped: () => { ttsSpeakingRef.current = false; after?.(); },
      onError: () => { ttsSpeakingRef.current = false; after?.(); },
    });
  };

  // 최근 내용 비교용
  const lastSpeakRef = useRef(0);
  const lastGroupsRef = useRef({ left: '', right: '' });

  // “YOLO 안내 TTS → 5초 명령 청취” 제어
  const [cmdEnabled, setCmdEnabled] = useState(false);
  const cmdTimeoutRef = useRef(null);
  const cmdHandledRef = useRef(false);

  const ROUTES = {
    OBJECT:  'HomeS',
    OCR:     'OCR',
    NAV:     'Navigation',
    SETTING: 'Setting',
  };

  const normalizeCmd = (s = '') =>
    s.toLowerCase().replace(/[\s.,!?~]/g, '').replace(/오\s*씨\s*알/g, '오씨알');

  // 헬스 체크(선택)
  useEffect(() => {
    if (!isFocused) return;
    (async () => {
      try {
        const r = await fetch('http://3.37.7.103:5013/health');
        const t = await r.text();
        console.log('🔗 [Home health 5013]', r.status, t);
      } catch (e) {
        console.log('❌ [Home health error]', e?.message ?? e);
      }
    })();
  }, [isFocused]);

  // Socket.IO 초기화
  useEffect(() => {
    const sock = io(SERVER_URL, { transports: ['websocket'], reconnection: true });
    socketRef.current = sock;

    sock.on('connect',    () => console.log('✅ Socket connected'));
    sock.on('disconnect', () => console.log('❌ Socket disconnected'));
    sock.on('detection',  data => setDetections(data || []));
    sock.on('class_names', payload => {
      const arr = payload?.classes || [];
      setClassNames(arr.map(String));
      console.log('📚 YOLO classes:', arr);
    });

    return () => sock.disconnect();
  }, []);

  // 자동 프레임 전송 (명령청취/TTS 중에는 전송 스킵)
  useEffect(() => {
    if (!permission?.granted || !isFocused) return;

    const SEND_INTERVAL_MS = 4000;
    const READY_DELAY_MS   = 1800;

    const interval = setInterval(async () => {
      if (cmdEnabled || ttsSpeakingRef.current) return;
      if (!frameReady) return;
      setFrameReady(false);

      try {
        const photo = await cameraRef.current.takePictureAsync({
          base64: true,
          quality: 0.28,
        });
        setPhotoSize({ width: photo.width, height: photo.height });

        const imgData = 'data:image/jpeg;base64,' + photo.base64;
        socketRef.current.emit('image', { image: imgData, width: photo.width, height: photo.height });
        console.log('📤 Frame sent');
      } catch (e) {
        console.error('🚫 sendFrame error', e);
      } finally {
        setTimeout(() => setFrameReady(true), READY_DELAY_MS);
      }
    }, SEND_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [permission, isFocused, frameReady, cmdEnabled]);

  // YOLO 결과 안내 TTS (cmdEnabled 동안엔 mute)
  useEffect(() => {
    if (!announceOn) return;
    if (cmdEnabled) return;
    if (photoSize.width <= 1 || detections.length === 0) return;

    const scaleX = previewWidth / photoSize.width;
    const centerX = previewWidth / 2;

    const leftSet = new Set();
    const rightSet = new Set();

    for (const item of detections) {
      const [xmin, , xmax] = item.bbox;
      const midX = ((xmin + xmax) / 2) * scaleX;
      if (midX < centerX) leftSet.add(item.class_name);
      else rightSet.add(item.class_name);
    }

    const leftArr = Array.from(leftSet);
    const rightArr = Array.from(rightSet);
    if (leftArr.length === 0 && rightArr.length === 0) return;

    const leftStr = leftArr.join(',');
    const rightStr = rightArr.join(',');

    const now = Date.now();
    const cooldownMs = 2500;
    const contentChanged =
      leftStr !== lastGroupsRef.current.left || rightStr !== lastGroupsRef.current.right;
    const timeOk = now - lastSpeakRef.current > cooldownMs;

    if (!timeOk || !contentChanged) return;

    lastSpeakRef.current = now;
    lastGroupsRef.current = { left: leftStr, right: rightStr };

    const msg = (leftArr.length && rightArr.length)
      ? `왼쪽에는 ${leftArr.join(', ')} 있고, 오른쪽에는 ${rightArr.join(', ')} 있습니다.`
      : leftArr.length ? `왼쪽에 ${leftArr.join(', ')} 있습니다.` : `오른쪽에 ${rightArr.join(', ')} 있습니다.`;

    console.log('🗣️ speak:', msg);

    speakSafe(msg, { language: 'ko-KR', rate: 2.0 }, () => {
      openCommandWindow();
    });
  }, [detections, photoSize, announceOn, cmdEnabled]);

  // 화면 진입 안내 (선택)
  useEffect(() => {
    if (!isFocused) {
      setCmdEnabled(false);
      try { Speech.stop(); } catch {}
      clearTimeout(cmdTimeoutRef.current);
      return;
    }
    console.log('🏠 홈 진입');
  }, [isFocused]);

  const openCommandWindow = () => {
    if (!isFocused) return;
    clearTimeout(cmdTimeoutRef.current);
    cmdHandledRef.current = false;

    speakSafe('원하시는 기능을 말씀해 주세요.', { language: 'ko-KR', rate: 1.25 }, () => {
      setCmdEnabled(true);
      console.log('🎧 명령 청취 시작 (5초)');
      cmdTimeoutRef.current = setTimeout(() => {
        if (!cmdHandledRef.current) console.log('⏱️ 명령 청취 타임아웃');
        closeCommandWindow();
      }, 5000);
    });
  };

  const closeCommandWindow = () => {
    clearTimeout(cmdTimeoutRef.current);
    if (cmdEnabled) {
      setCmdEnabled(false);
      console.log('🛑 명령 청취 종료');
    }
  };

  const setTargetFromSpeech = (phrase) => {
    const want = (phrase || '').trim().toLowerCase();
    if (!want) return false;

    const candidates = classNames.filter(c => c.toLowerCase().includes(want));
    if (candidates.length === 0) {
      speakSafe('모델에 없는 대상이라서 찾을 수 없습니다.', { language: 'ko-KR', rate: 1.8 });
      console.log('ℹ️ [CMD 찾기] 미매칭:', want);
      return false;
    }
    const chosen = candidates[0];
    setTargetClass(chosen);
    speakSafe(`${chosen}를 찾는 중입니다.`, { language: 'ko-KR', rate: 1.8 });
    console.log('🎯 [CMD 찾기] 대상 설정:', chosen);
    return true;
  };

  useAutoSTT({
    endpoint: STT_ENDPOINT,
    enabled: isFocused && cmdEnabled,
    mode: 'prompt',
    segmentMs: 5000,
    useCue: true,
    cueChime: true,
    cueSpeak: false,
    listenTimeoutMs: 6000,
    noResultText: '',
    onResult: ({ text }) => {
      const raw = (text || '').trim();
      if (!raw) return;
      if (cmdHandledRef.current) return;

      const lower = raw.toLowerCase();
      const norm  = normalizeCmd(raw);
      console.log('✅ [CMD STT]:', raw);

      const go = (routeName, spokenLabel) => {
        cmdHandledRef.current = true;
        closeCommandWindow();
        if (spokenLabel) speakSafe(`${spokenLabel} 화면으로 이동합니다.`, { language: 'ko-KR', rate: 1.2 });
        try { navigation.navigate(routeName); } catch {}
      };

      if (
        norm.includes('글자인식') || norm.includes('글자') || norm === '글' ||
        lower.includes('ocr') || norm.includes('텍스트') || norm.includes('오씨알')
      ) return go(ROUTES.OCR, '글자 인식');

      if (
        norm.includes('길찾기') || norm === '길' ||
        lower.includes('navigation') || norm.includes('네비') || norm.includes('네비게이션')
      ) return go(ROUTES.NAV, '길찾기');

      if (norm.includes('설정') || lower.includes('setting') || lower.includes('settings'))
        return go(ROUTES.SETTING, '설정');

      if (norm.includes('시작')) {
        cmdHandledRef.current = true;
        closeCommandWindow();
        setAnnounceOn(true);
        return speakSafe('객체 안내를 시작합니다.', { language: 'ko-KR', rate: 1.2 });
      }

      const m1 = raw.match(/찾기\s+(.+)/);
      const m2 = raw.match(/(.+?)\s*찾아(줘)?$/);
      if (m1?.[1]) {
        cmdHandledRef.current = true;
        closeCommandWindow();
        if (navigation.getCurrentRoute?.()?.name !== ROUTES.OBJECT) {
          navigation.navigate(ROUTES.OBJECT);
          setTimeout(() => setTargetFromSpeech(m1[1]), 300);
        } else setTargetFromSpeech(m1[1]);
        return;
      }
      if (m2?.[1]) {
        cmdHandledRef.current = true;
        closeCommandWindow();
        if (navigation.getCurrentRoute?.()?.name !== ROUTES.OBJECT) {
          navigation.navigate(ROUTES.OBJECT);
          setTimeout(() => setTargetFromSpeech(m2[1]), 300);
        } else setTargetFromSpeech(m2[1]);
      }
    },
  });

  // 권한 요청 UI
  if (!permission) return <View />;
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text onPress={requestPermission} style={styles.link}>
          카메라 권한 요청
        </Text>
      </View>
    );
  }

  // 렌더링
  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <TouchableOpacity
          style={styles.btn}
          onPress={() => speakSafe('찾을 대상을 입력해 주세요.', { language: 'ko-KR', rate: 1.6 })}
        >
          <Text style={styles.btnTxt}>찾기</Text>
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="예: wallet, person, traffic light"
          placeholderTextColor="#999"
          value={targetInput}
          onChangeText={setTargetInput}
          autoCapitalize="none"
        />

        <TouchableOpacity
          style={[styles.btn, styles.btnConfirm]}
          onPress={() => {
            const want = (targetInput || '').trim().toLowerCase();
            if (!want) return;
            const candidates = classNames.filter(c => c.toLowerCase().includes(want));
            if (candidates.length === 0)
              return speakSafe('모델에 없는 클래스라서 찾을 수 없습니다.', { language: 'ko-KR', rate: 1.8 });
            const chosen = candidates[0];
            setTargetClass(chosen);
            speakSafe(`${chosen}를 찾는 중입니다.`, { language: 'ko-KR', rate: 1.8 });
          }}
        >
          <Text style={styles.btnTxt}>확인</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, styles.btnClear]}
          onPress={() => {
            setTargetClass('');
            setTargetInput('');
            setAnnounceOn(true);
            speakSafe('찾기를 종료하고 일반 안내로 돌아갑니다.', { language: 'ko-KR', rate: 1.6 });
          }}
        >
          <Text style={styles.btnTxt}>취소</Text>
        </TouchableOpacity>
      </View>

      {isFocused && <CameraView style={styles.camera} ref={cameraRef} />}
    </View>
  );
}

// ✅ 빠져있던 styles 정의 추가
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  camera:    { flex: 1 },

  center: {
    flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#121212',
  },
  link: { fontSize: 18, color: '#4FC3F7', textDecorationLine: 'underline' },

  searchBar: {
    position: 'absolute', zIndex: 10, top: 10, left: 10, right: 10,
    flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  input: {
    flex: 1, height: 40, backgroundColor: '#1e1e1e', color: '#fff',
    borderRadius: 8, paddingHorizontal: 10, borderWidth: 1, borderColor: '#333',
  },
  btn: {
    paddingHorizontal: 12, height: 40, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center', backgroundColor: '#2e7d32',
  },
  btnConfirm: { backgroundColor: '#3367d6' },
  btnClear:   { backgroundColor: '#9e2a2a' },
  btnTxt:     { color: '#fff', fontWeight: 'bold' },
});
