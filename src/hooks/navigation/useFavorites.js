// src/hooks/useFavorites.js
import * as SecureStore from 'expo-secure-store';
import { useState } from 'react';
import { Alert } from 'react-native';
import { geocode } from '../../utils/navigation/tmap';

export function useFavorites() {
  const [favoritesList, setFavoritesList] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const getFavoritesList = async () => {
    try {
      const deviceId = await SecureStore.getItemAsync('deviceId');
      const url = `http://3.37.7.103:5010/setting/favorites?device_id=${encodeURIComponent(deviceId)}`;

      const response = await fetch(url, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (response.ok) {
        const data = await response.json();
        setFavoritesList(data);
      } else {
        console.log('즐겨찾기 목록 가져오기 실패');
      }
    } catch (error) {
      console.error('즐겨찾기 목록 가져오기 오류:', error);
    }
  };

  const checkIfAlreadyInFavorites = async (address) => {
    try {
      const deviceId = await SecureStore.getItemAsync('deviceId');
      const url = `http://3.37.7.103:5010/setting/favorites?device_id=${encodeURIComponent(deviceId)}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        const favorites = await response.json();
        return favorites.some(fav => fav.address === address);
      }
      return false;
    } catch (error) {
      console.error('즐겨찾기 확인 실패:', error);
      return false;
    }
  };

  const handleFavoritePress = async (favorite, currentLocation, onNavigate) => {
    if (!currentLocation) {
      Alert.alert('알림', '현재 위치를 먼저 확인해 주세요.');
      return;
    }

    try {
      setIsSearching(true);
      const result = await geocode(favorite.address);
      
      onNavigate({
        currentLocation,
        destination: result.name || favorite.name,
        destinationCoords: {
          latitude: result.latitude,
          longitude: result.longitude
        }
      });
    } catch (error) {
      console.error('즐겨찾기 주소 검색 실패:', error);
      Alert.alert(
        '검색 실패', 
        '해당 주소를 찾을 수 없습니다.\n\n다시 시도해 주세요.'
      );
    } finally {
      setIsSearching(false);
    }
  };

  return {
    favoritesList,
    isSearching,
    getFavoritesList,
    checkIfAlreadyInFavorites,
    handleFavoritePress,
  };
}
