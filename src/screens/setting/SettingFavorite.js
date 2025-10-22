import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import Header from "../../components/setting/favorites/Header";
import CRUD from "../../components/setting/favorites/CRUD";
import AddModal from "../../components/setting/favorites/AddModal";
import EditModal from "../../components/setting/favorites/EditModal";
import FavoritesList from "../../components/setting/favorites/FavoritesList";
import { useFavorites } from "../../hooks/setting/useFavorites";

const SettingFavorite = () => {
  const { favoriteList, addFavorite, updateFavorite, deleteFavorite } =
    useFavorites();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");

  const [editName, setEditName] = useState("");
  const [editAddress, setEditAddress] = useState("");

  const handleAdd = async () => {
    await addFavorite(name, address);
    setName("");
    setAddress("");
    setIsModalVisible(false);
  };

  const handleChange = async () => {
    if (!selectedItem) return;
    await updateFavorite(selectedItem.favorite_id, editName, editAddress);
    setEditName("");
    setEditAddress("");
    setSelectedItem(null);
    setIsEditModalVisible(false);
  };

  const handleDelete = async () => {
    if (!selectedItem) return;
    await deleteFavorite(selectedItem.favorite_id);
    setEditName("");
    setEditAddress("");
    setSelectedItem(null);
    setIsEditModalVisible(false);
  };

  return (
    <View style={styles.container}>
      <View style={{ flex: 3 }}>
        <Header />
      </View>

      <View style={{ flex: 2 }}>
        <CRUD onAdd={() => setIsModalVisible(true)} />
      </View>

      <View style={{ flex: 8 }}>
        <FavoritesList
          favoriteList={favoriteList}
          onItemPress={(item) => {
            setSelectedItem(item);
            setEditName(item.name);
            setEditAddress(item.address);
            setIsEditModalVisible(true);
          }}
        />
      </View>

      <AddModal
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        onSave={handleAdd}
        name={name}
        setName={setName}
        address={address}
        setAddress={setAddress}
      />

      <EditModal
        visible={isEditModalVisible}
        onClose={() => setIsEditModalVisible(false)}
        onSave={handleChange}
        onDelete={handleDelete}
        name={editName}
        setName={setEditName}
        address={editAddress}
        setAddress={setEditAddress}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#121212" },
});

export default SettingFavorite;
