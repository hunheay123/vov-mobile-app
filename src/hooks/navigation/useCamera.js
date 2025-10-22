// src/hooks/useCamera.js
import { useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import { speakWithOptions } from '../../utils/speechHelper';

export function useCamera() {
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraReady, setCameraReady] = useState(false);
  const cameraRef = useRef(null);

  const handleCameraReady = () => {
    console.log('📱 Camera is ready');
    setCameraReady(true);
    speakWithOptions('카메라가 준비되었습니다. 실시간 안내를 시작합니다.');
  };

  return {
    permission,
    requestPermission,
    cameraReady,
    cameraRef,
    handleCameraReady,
  };
}
