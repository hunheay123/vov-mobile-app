// src/components/navigation/FavoritesList.js
import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export function FavoritesList({ favorites, onFavoritePress, isSearching }) {
  if (!favorites || favorites.length === 0) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>즐겨찾기</Text>
      <FlatList
        data={favorites}
        keyExtractor={(item) => item.favorite_id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.item}
            onPress={() => onFavoritePress(item)}
            disabled={isSearching}
          >
            <Text style={styles.name}>{item.name || '이름 없음'}</Text>
            <Text style={styles.address}>{item.address}</Text>
          </TouchableOpacity>
        )}
        showsVerticalScrollIndicator={false}
        style={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
  },
  title: {
    color: '#FF8C42',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  list: {
    maxHeight: 200,
  },
  item: {
    backgroundColor: '#333',
    padding: 16,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#FF8C42',
  },
  name: {
    color: '#FF8C42',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  address: {
    color: '#ccc',
    fontSize: 14,
  },
});
