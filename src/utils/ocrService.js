import Constants from "expo-constants";

const API_BASE_URL = Constants.expoConfig.extra.OCR_API_BASE_URL;

export async function uploadOCRImage(photo) {
  const formData = new FormData();
  formData.append("image", {
    uri: photo.uri,
    name: "OCR.jpg",
    type: "image/jpeg",
  });

  const response = await fetch(`${API_BASE_URL}/ocr/image`, {
    method: "POST",
    body: formData,
    headers: { "Content-Type": "multipart/form-data" },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`서버 오류 ${response.status}: ${errorText}`);
  }

  return response.json();
}
