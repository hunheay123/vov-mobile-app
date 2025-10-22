// src/components/navigation/SearchDestination.js
import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export function SearchDestination({
  destinationInput,
  onDestinationChange,
  onSearch,
  isSearching,
  onVoiceInput,
  currentLocation,
}) {
  return (
    <>
      <Text style={styles.label}>도착지</Text>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          placeholder="목적지를 입력하세요 (예: 신림역, 강남역, 서울역, 홍대입구역)"
          placeholderTextColor="#666"
          value={destinationInput}
          onChangeText={onDestinationChange}
          onSubmitEditing={() => onSearch(destinationInput)}
        />
        <TouchableOpacity 
          style={[styles.searchButton, isSearching && styles.searchButtonDisabled]} 
          onPress={() => onSearch(destinationInput)}
          disabled={isSearching || !destinationInput.trim()}
        >
          <Text style={styles.searchButtonText}>
            {isSearching ? '검색 중...' : '검색'}
          </Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.helpContainer}>
        <Text style={styles.helpText}>
          💡 검색 예시: 신림역, 강남역, 서울역, 홍대입구역, 명동, 강남대로, 코엑스, 롯데월드
        </Text>
      </View>

      <View style={styles.orContainer}>
        <Text style={styles.orText}>또는</Text>
      </View>

      <TouchableOpacity 
        style={[styles.voiceButton, !currentLocation && styles.voiceButtonDisabled]} 
        onPress={onVoiceInput}
        disabled={!currentLocation}
      >
        <Text style={styles.voiceButtonText}>
          음성으로 목적지 입력
        </Text>
      </TouchableOpacity>
    </>
  );
}

const styles = StyleSheet.create({
  label: {
    color: '#fff',
    fontSize: 18,
    marginTop: 30,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  textInput: {
    flex: 1,
    backgroundColor: '#222',
    padding: 14,
    borderRadius: 8,
    color: '#fff',
    fontSize: 16,
  },
  searchButton: {
    backgroundColor: '#4FC3F7',
    padding: 14,
    borderRadius: 8,
    minWidth: 60,
    alignItems: 'center',
  },
  searchButtonDisabled: {
    backgroundColor: '#666',
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  helpContainer: {
    marginTop: 8,
    padding: 12,
    backgroundColor: '#1a1a1a',
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#4FC3F7',
  },
  helpText: {
    color: '#aaa',
    fontSize: 12,
    lineHeight: 16,
  },
  orContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  orText: {
    color: '#666',
    fontSize: 16,
  },
  voiceButton: {
    backgroundColor: '#333',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4FC3F7',
  },
  voiceButtonDisabled: {
    backgroundColor: '#111',
    borderColor: '#333',
    opacity: 0.5,
  },
  voiceButtonText: {
    color: '#4FC3F7',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
