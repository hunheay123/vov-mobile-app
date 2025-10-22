import React from "react";
import { FlatList, TouchableOpacity, Text, StyleSheet } from "react-native";

const FavoritesList = ({ favoriteList, onItemPress }) => {
  return (
    <FlatList
      data={favoriteList}
      keyExtractor={(item) => item.favorite_id?.toString()}
      renderItem={({ item }) => (
        <TouchableOpacity style={styles.card} onPress={() => onItemPress(item)}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.address}>{item.address}</Text>
        </TouchableOpacity>
      )}
      contentContainerStyle={styles.listContainer}
    />
  );
};

const styles = StyleSheet.create({
  listContainer: {
    padding: 10,
  },
  card: {
    backgroundColor: "#2C2C2C",
    borderRadius: 12,
    paddingVertical: 20,
    paddingHorizontal: 20,
    marginBottom: 14,
    elevation: 4,
  },
  name: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 10,
  },
  address: {
    fontSize: 22,
    color: "#FFFFFF",
    textAlign: "center",
  },
});

export default FavoritesList;
