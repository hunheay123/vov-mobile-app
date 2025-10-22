// src/hooks/useLocationAddress.js
import * as Location from 'expo-location';
import { useState } from 'react';
import { Alert } from 'react-native';
import { reverseGeocode } from '../../utils/navigation/tmap';
import { speakWithOptions } from '../../utils/speechHelper';

export function useLocationAddress() {
  const [currentLocation, setCurrentLocation] = useState(null);
  const [currentAddress, setCurrentAddress] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchLocation = async () => {
    try {
      setIsLoading(true);
      // 위치 권한 요청
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          '위치 권한 필요',
          '길찾기 기능을 사용하려면 위치 권한이 필요합니다.',
          [{ text: '확인' }]
        );
        setCurrentAddress('위치 권한이 필요합니다.');
        setIsLoading(false);
        return;
      }

      // 현재 위치 가져오기
      const location = await Location.getCurrentPositionAsync({
        accuracy: 5,
        timeInterval: 10000,
        distanceInterval: 10,
      });
      
      const { latitude, longitude } = location.coords;
      setCurrentLocation({ latitude, longitude });

      // 주소 변환 시도
      try {
        const addr = await reverseGeocode(latitude, longitude);
        setCurrentAddress(addr);
        speakWithOptions('목적지를 입력하거나 음성으로 말씀해 주세요.');
      } catch (apiError) {
        console.error('📍 주소 변환 실패:', apiError);
        setCurrentAddress(`위치: ${latitude.toFixed(6)}, ${latitude.toFixed(6)}`);
        speakWithOptions('목적지를 입력하거나 음성으로 말씀해 주세요.');
      }
    } catch (e) {
      console.error('📍 위치 가져오기 실패:', e);
      setCurrentAddress('현재 위치를 불러올 수 없습니다.');
      speakWithOptions('위치를 가져올 수 없습니다. 다시 시도해 주세요.');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    currentLocation,
    currentAddress,
    isLoading,
    fetchLocation,
  };
}
