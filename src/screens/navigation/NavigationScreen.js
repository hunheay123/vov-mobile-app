// screens/navigation/NavigationScreen.js
import { useFocusEffect } from '@react-navigation/native';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { FavoritesList } from '../../components/navigation/FavoritesList';
import { SearchDestination } from '../../components/navigation/SearchDestination';
import { useFavorites } from '../../hooks/navigation/useFavorites';
import { useLocationAddress } from '../../hooks/navigation/useLocationAddress';
import { geocode } from '../../utils/navigation/tmap';
import { speakWithOptions, startSTT } from '../../utils/speechHelper';

export default function NavigationScreen({ navigation }) {
  const [destinationInput, setDestinationInput] = useState('');
  const [destination, setDestination] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const {
    currentLocation,
    currentAddress,
    isLoading,
    fetchLocation
  } = useLocationAddress();

  const {
    favoritesList,
    getFavoritesList,
    handleFavoritePress
  } = useFavorites();

  useFocusEffect(
    React.useCallback(() => {
      fetchLocation();
      getFavoritesList();
      setDestination('');
      setDestinationInput('');
    }, [])
  );

  const handleSTT = () => {
    if (!currentLocation) {
      speakWithOptions('현재 위치를 먼저 확인해 주세요.');
      return;
    }
    
    speakWithOptions('목적지를 말씀해 주세요.');
    startSTT(
      (recognizedText) => {
        setDestinationInput(recognizedText);
        handleSearchDestination(recognizedText);
      },
      (error) => {
        console.error('STT 오류:', error);
        speakWithOptions('음성 인식에 실패했습니다. 다시 시도해 주세요.');
      }
    );
  };

  const handleSearchDestination = async (searchText) => {
    if (!searchText.trim()) {
      Alert.alert('알림', '목적지를 입력해 주세요.');
      return;
    }

    if (!currentLocation) {
      Alert.alert('알림', '현재 위치를 먼저 확인해 주세요.');
      return;
    }

    try {
      setIsSearching(true);
      const result = await geocode(searchText);
      
      setDestination(result.name || searchText);
      setDestinationInput(searchText);
      
      navigation.navigate('Route', {
        currentLocation: currentLocation,
        destination: result.name || searchText,
        destinationCoords: {
          latitude: result.latitude,
          longitude: result.longitude
        }
      });
    } catch (error) {
      console.error('목적지 검색 실패:', error);
      Alert.alert(
        '검색 실패', 
        '해당 주소를 찾을 수 없습니다.\n\n예시: 신림역, 강남역, 서울역, 홍대입구역, 명동, 강남대로\n\n다시 시도해 주세요.'
      );
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📍 길 찾기</Text>

      <Text style={styles.label}>출발지</Text>
      <View style={styles.inputBoxActive}>
        <Text style={styles.inputText}>
          {isLoading ? '위치 확인 중...' : currentAddress}
        </Text>
      </View>

      <SearchDestination
        destinationInput={destinationInput}
        onDestinationChange={setDestinationInput}
        onSearch={handleSearchDestination}
        isSearching={isSearching}
        onVoiceInput={handleSTT}
        currentLocation={currentLocation}
      />

      <FavoritesList
        favorites={favoritesList}
        onFavoritePress={(favorite) => handleFavoritePress(favorite, currentLocation, (params) => {
          navigation.navigate('Route', params);
        })}
        isSearching={isSearching}
      />

      {destination && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultLabel}>선택된 목적지:</Text>
          <Text style={styles.resultText}>{destination}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 24 },
  title: {
    fontSize: 28,
    color: '#4FC3F7',
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 20,
  },
  label: {
    color: '#fff',
    fontSize: 18,
    marginTop: 30,
    marginBottom: 8,
  },
  inputBoxActive: {
    backgroundColor: '#444',
    padding: 14,
    borderRadius: 8,
  },
  inputText: {
    color: '#fff',
    fontSize: 16,
  },
  resultContainer: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#222',
    borderRadius: 8,
  },
  resultLabel: {
    color: '#4FC3F7',
    fontSize: 14,
    marginBottom: 4,
  },
  resultText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});