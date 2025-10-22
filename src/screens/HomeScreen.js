import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Text } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useIsFocused } from '@react-navigation/native';
import { useNavigation } from "@react-navigation/native";
import * as Speech from "expo-speech";

import useYoloSocket from '../hooks/yolo/useYoloSocket';
import { speakWithOptions as speakText, stopSpeech as stopSpeaking } from '../utils/speechHelper';
import { koreanToEnglishMap, getReadableName } from '../constants/yoloClasseMapping';
import { splitDetectionsBySide, filterByTarget } from '../utils/yolo/detectionProcessor';

import SearchBar from '../components/yolo/SearchBar';

const { width: previewWidth, height: previewHeight } = Dimensions.get('window');
const SERVER_URL = 'http://3.37.7.103:5000';

export default function HomeScreen() {
  const cameraRef = useRef(null);
  const isFocused = useIsFocused();
  const [permission, requestPermission] = useCameraPermissions();

  const { detections, classNames, sendFrame } = useYoloSocket(SERVER_URL);
  const [photoSize, setPhotoSize] = useState({ width: 1, height: 1 });
  const [frameReady, setFrameReady] = useState(true);

  const [targetInput, setTargetInput] = useState('');
  const [targetClass, setTargetClass] = useState('');

  const lastSpeakRef = useRef(0);
  const lastGroupsRef = useRef({ left: '', right: '' });

  const navigation = useNavigation();
  useEffect(() => {
    const StartTTS = navigation.addListener("focus", () => {
      Speech.speak("객체인식");
    });

    return StartTTS;
  }, [navigation]);

  useEffect(() => {
    if (!permission?.granted || !isFocused) return;

    const interval = setInterval(async () => {
      if (!frameReady) return;
      setFrameReady(false);

      try {
        const photo = await cameraRef.current.takePictureAsync({
          base64: true,
          quality: 0.3,
        });
        setPhotoSize({ width: photo.width, height: photo.height });
        const imgData = 'data:image/jpeg;base64,' + photo.base64;
        sendFrame(imgData, photo.width, photo.height);
      } catch (e) {
        console.error('🚫 sendFrame error', e);
      } finally {
        setTimeout(() => setFrameReady(true), 5000);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [permission, isFocused, frameReady]);

  useEffect(() => {
    if (photoSize.width <= 1 || detections.length === 0) return;
    const visible = filterByTarget(detections, targetClass);
    const [leftArr, rightArr] = splitDetectionsBySide(visible, previewWidth, photoSize.width);

    const leftStr = leftArr.join(',');
    const rightStr = rightArr.join(',');
    const now = Date.now();
    const cooldownMs = 2500;
    const contentChanged = leftStr !== lastGroupsRef.current.left || rightStr !== lastGroupsRef.current.right;
    const timeOk = now - lastSpeakRef.current > cooldownMs;

    if ((leftArr.length || rightArr.length) && contentChanged && timeOk) {
      let msg = '';
      if (leftArr.length > 0 && rightArr.length > 0) {
        msg = `왼쪽에는 ${leftArr.map(getReadableName).join(', ')} 있고, 오른쪽에는 ${rightArr.map(getReadableName).join(', ')} 있습니다.`;
      } else if (leftArr.length > 0) {
        msg = `왼쪽에 ${leftArr.map(getReadableName).join(', ')} 있습니다.`;
      } else if (rightArr.length > 0) {
        msg = `오른쪽에 ${rightArr.map(getReadableName).join(', ')} 있습니다.`;
      }
      if (msg) {
        Speech.speak(msg);
        lastSpeakRef.current = now;
        lastGroupsRef.current = { left: leftStr, right: rightStr };
      }
    }
  }, [detections, photoSize, targetClass]);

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

  return (
    <View style={styles.container}>
      <SearchBar
        targetInput={targetInput}
        setTargetInput={setTargetInput}
        onSearch={() => Speech.speak('찾을 대상을 입력해 주세요.')}
        onConfirm={() => {
          const want = (targetInput || '').trim();
          if (!want) return;
          const converted = koreanToEnglishMap[want] || want.toLowerCase();
          const candidates = classNames.filter(c => c.toLowerCase().includes(converted));
          if (candidates.length === 0) {
            Speech.speak('모델에 없는 클래스라서 찾을 수 없습니다.');
            return;
          }
          const chosen = candidates[0];
          setTargetClass(chosen);
          Speech.speak(`${getReadableName(chosen)}를 찾는 중입니다.`);
        }}
        onCancel={() => {
          setTargetClass('');
          setTargetInput('');
          Speech.speak('찾기를 종료하고 일반 안내로 돌아갑니다.');
        }}
      />

      {isFocused && <CameraView style={styles.camera} ref={cameraRef} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  camera: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#121212' },
  link: { fontSize: 18, color: '#4FC3F7', textDecorationLine: 'underline' },
});
