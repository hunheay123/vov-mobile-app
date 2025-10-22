import { getDeviceId } from "./GetDeviceId";
import Constants from "expo-constants";

const API_BASE_URL = Constants.expoConfig.extra.Auth_API_BASE_URL;

export const authenticateDevice = async () => {
  try {
    const deviceId = await getDeviceId();

    const response = await fetch(`${API_BASE_URL}/auth/deviceId`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deviceId }),
    });

    if (!response.ok) {
      throw new Error("Failed to authenticate device");
    }

    return deviceId;
  } catch (error) {
    console.error("authenticateDevice Error:", error);
    throw error;
  }
};
