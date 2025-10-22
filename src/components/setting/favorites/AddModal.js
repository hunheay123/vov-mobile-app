import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
} from "react-native";

const AddModal = ({
  visible,
  onClose,
  onSave,
  name,
  setName,
  address,
  setAddress,
}) => (
  <Modal visible={visible} transparent animationType="slide">
    <View style={styles.modalBackground}>
      <View style={styles.modal}>
        <Text style={styles.label}>이름</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="이름을 입력하세요"
          placeholderTextColor="#AAA"
        />
        <Text style={styles.label}>주소</Text>
        <TextInput
          style={styles.input}
          value={address}
          onChangeText={setAddress}
          placeholder="주소를 입력하세요"
          placeholderTextColor="#AAA"
        />
        <View style={styles.row}>
          <TouchableOpacity onPress={onSave} style={styles.actionButton}>
            <Text style={styles.actionText}>추가</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onClose} style={styles.actionButton}>
            <Text style={styles.actionText}>닫기</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    width: 300,
    padding: 20,
    borderRadius: 12,
    backgroundColor: "#121212",
  },
  label: { fontSize: 24, color: "#FFF", marginVertical: 8 },
  input: {
    fontSize: 20,
    backgroundColor: "#2C2C2C",
    color: "#FFF",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  row: { flexDirection: "row", justifyContent: "space-around" },
  actionButton: { padding: 10 },
  actionText: { fontSize: 20, color: "#FFF" },
});

export default AddModal;
