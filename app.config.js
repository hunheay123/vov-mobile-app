// C:\VOV_STT\app.config.js
// dotenv가 없을 때도 동작하도록 안전 처리
try { require('dotenv/config'); } catch (e) {}

export default {
  expo: {
    name: "VISIONOFVISION",
    slug: "VISIONOFVISION",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "automatic",
    newArchEnabled: true,

    splash: {
      image: "./assets/splash-icon.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff",
    },

    updates: {
      fallbackToCacheTimeout: 0,
    },

    assetBundlePatterns: ["**/*"],

    ios: {
      supportsTablet: true,
      // iOS 마이크 권한 안내 (선택)
      infoPlist: {
        NSMicrophoneUsageDescription: "음성 인식을 위해 마이크 접근 권한이 필요합니다."
      }
    },

    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#ffffff",
      },
      edgeToEdgeEnabled: true,
      // Android 마이크 권한 추가 ✅
      permissions: ["RECORD_AUDIO"],
      // 필요 시 패키지명(앞서 app.json에 쓰던 값 유지)
      package: "com.vov1234.visionofvision",
    },

    web: {
      favicon: "./assets/favicon.png",
    },

    // (선택) EAS projectId를 app.config에도 두고 싶다면 아래 추가
    extra: {
      YOLO_API_BASE_URL: process.env.YOLO_API_BASE_URL,
      OCR_API_BASE_URL: process.env.OCR_API_BASE_URL,
      Auth_API_BASE_URL: process.env.Auth_API_BASE_URL,
      Speech_API_BASE_URL: process.env.Speech_API_BASE_URL,
      Favorites_API_BASE_URL: process.env.Favorites_API_BASE_URL,
      INSTAGRAM_URL: process.env.INSTAGRAM_URL,
      eas: {
        projectId: "e2746c78-4794-41f1-8995-0f05a83a9044",
      },
    },

    // usesCleartextTraffic 유지 (HTTP 엔드포인트 쓰는 경우 필요)
    plugins: [
      [
        "expo-build-properties",
        {
          android: { usesCleartextTraffic: true }
        }
      ]
    ],
  },
};
