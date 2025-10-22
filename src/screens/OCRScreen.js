import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useCameraPermissions } from "expo-camera";
import { useIsFocused, useFocusEffect } from "@react-navigation/native";
import { speakWithOptions, stopSpeech } from "../utils/speechHelper";
import { uploadOCRImage } from "../utils/ocrService";
import CameraCapture from "../components/CameraCapture";

export default function OCRScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [disabled, setDisabled] = useState(false);
  const isFocused = useIsFocused();

  useFocusEffect(
    React.useCallback(() => {
      speakWithOptions("글자 인식 화면입니다.");
      return () => stopSpeech();
    }, [])
  );

  const handleCapture = async (photo) => {
    setDisabled(true);
    try {
      speakWithOptions("글자 인식을 진행합니다. 잠시만 기다려 주세요.", {
        language: "ko-KR",
      });

      const result = await uploadOCRImage(photo);
      const text =
        result.translated_text || "인식된 글자가 없습니다. 다시 시도해 주세요.";
      speakWithOptions(text, { language: "ko-KR" });
    } catch (err) {
      console.error("OCR 업로드 실패:", err);
      speakWithOptions("오류가 발생했습니다. 글자 인식에 실패했습니다.", {
        language: "ko-KR",
      });
    } finally {
      setDisabled(false);
    }
  };

  if (!permission) return <View />;
  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>카메라 권한이 필요합니다.</Text>
        <Text style={styles.link} onPress={requestPermission}>
          권한 허용
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {isFocused ? (
        <CameraCapture onCapture={handleCapture} disabled={disabled} />
      ) : (
        <View style={styles.camera} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center" },
  message: { textAlign: "center", paddingBottom: 10 },
  link: { fontSize: 18, color: "blue", textAlign: "center" },
  camera: { flex: 1 },
});
