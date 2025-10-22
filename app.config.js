import "dotenv/config";

export default {
  expo: {
    name: "VISIONOFVISION",
    slug: "VISIONOFVISION",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "automatic",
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
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#ffffff",
      },
    },
    web: {
      favicon: "./assets/favicon.png",
    },

    extra: {
      YOLO_API_BASE_URL: process.env.YOLO_API_BASE_URL,
      OCR_API_BASE_URL: process.env.OCR_API_BASE_URL,
      Auth_API_BASE_URL: process.env.Auth_API_BASE_URL,
      Speech_API_BASE_URL: process.env.Speech_API_BASE_URL,
      Favorites_API_BASE_URL: process.env.Favorites_API_BASE_URL,
      INSTAGRAM_URL: process.env.INSTAGRAM_URL,
    },
  },
};
