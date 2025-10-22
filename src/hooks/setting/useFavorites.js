import { useState, useEffect } from "react";
import * as SecureStore from "expo-secure-store";
import { speakWithOptions } from "../../utils/speechHelper";
import Constants from "expo-constants";

const API_BASE_URL = Constants.expoConfig.extra.Favorites_API_BASE_URL;

export const useFavorites = () => {
  const [favoriteList, setFavoriteList] = useState([]);
  const [disabled, setDisabled] = useState(false);

  const getFavoriteList = async () => {
    const deviceId = await SecureStore.getItemAsync("deviceId");
    const url = `${API_BASE_URL}/setting/favorites?device_id=${encodeURIComponent(
      deviceId
    )}`;

    try {
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setFavoriteList(data);
      } else {
        console.log("서버 응답 실패");
      }
    } catch (err) {
      console.error("fetch error", err);
    }
  };

  const addFavorite = async (name, address) => {
    if (disabled) return;
    if (!name || !address) {
      alert("이름과 주소를 모두 입력해주세요!");
      return;
    }

    setDisabled(true);
    const deviceId = await SecureStore.getItemAsync("deviceId");
    const response = await fetch(`${API_BASE_URL}/setting/favorites`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deviceId, name, address }),
    });

    if (response.ok) {
      await getFavoriteList();
      speakWithOptions("추가 성공");
    } else {
      speakWithOptions("추가 실패");
    }
    setDisabled(false);
  };

  const updateFavorite = async (id, name, address) => {
    const deviceId = await SecureStore.getItemAsync("deviceId");
    const response = await fetch(`${API_BASE_URL}/setting/favorites/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ device_id: deviceId, name, address }),
    });

    if (response.ok) {
      await getFavoriteList();
      speakWithOptions("수정 완료");
    } else {
      speakWithOptions("수정 실패");
    }
  };

  const deleteFavorite = async (id) => {
    const deviceId = await SecureStore.getItemAsync("deviceId");
    const response = await fetch(`${API_BASE_URL}/setting/favorites/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json", "Device-ID": deviceId },
    });

    if (response.ok) {
      await getFavoriteList();
      speakWithOptions("삭제 성공");
    } else {
      speakWithOptions("삭제 실패");
    }
  };

  useEffect(() => {
    speakWithOptions("즐겨찾기");
    getFavoriteList();
  }, []);

  return { favoriteList, addFavorite, updateFavorite, deleteFavorite };
};
