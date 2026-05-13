# 👁️ VOV (Vision of Vision)

> **시각장애인을 위한 AI 기반 모바일 보조 앱**  
> YOLO 객체 감지 · OCR 문자 인식 · 음성 내비게이션 · 위험 감지를 통합한 React Native 앱

<br>

[![React Native](https://img.shields.io/badge/React_Native-0.76-61DAFB?style=flat-square&logo=react)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-52-000020?style=flat-square&logo=expo)](https://expo.dev/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-Realtime-010101?style=flat-square&logo=socket.io)](https://socket.io/)

---

## 📌 프로젝트 소개

**VOV(Vision of Vision)** 는 시각장애인이 일상에서 겪는 이동과 정보 접근의 어려움을 AI 기술로 해결하는 모바일 보조 앱입니다.

카메라를 통해 실시간으로 주변 환경을 분석하고, 그 결과를 **음성(TTS)** 으로 안내합니다.  
텍스트 읽기, 목적지까지의 경로 안내, 위험 물체 경고까지 — **손을 쓰지 않고 음성만으로** 앱의 모든 기능을 제어할 수 있습니다.

---

## ✨ 주요 기능

### 🔍 객체 탐지 (Home)
- **실시간 YOLO 객체 감지** — 카메라 프레임을 WebSocket으로 서버에 전송, 감지된 물체의 위치(좌/우)를 한국어 TTS로 안내
- **음성 명령 제어** — "찾기 [물체명]" 명령으로 특정 물체 탐색 가능
- **화면 내 위치 시각화** — 감지된 객체를 좌/우 영역으로 분류하여 화면에 표시

### 📄 문자 인식 (OCR)
- **음성 트리거** — "시작"이라고 말하면 자동으로 사진 촬영 후 OCR 처리
- **결과 음성 안내** — 인식된 텍스트를 TTS로 즉시 읽어줌
- **에코 억제** — TTS 출력 중 STT 오작동 방지 로직 적용

### 🗺️ 음성 내비게이션 (Navigation)
- **목적지 음성 검색** — TMap API 연동, 도보 경로 실시간 안내
- **즐겨찾기** — 자주 가는 장소 저장 및 음성으로 바로 호출
- **턴바이턴 안내** — 교차로마다 방향을 음성으로 안내

### ⚠️ 위험 감지 (Danger Detection)
- **위험 물체 실시간 감지** — 차량·장애물 등을 감지하면 음성 경고 + 진동(햅틱) 발생
- **경적 알림** — 긴급 위험 감지 시 경적 사운드 재생
- **신호등 인식** — 적신호/청신호 구별하여 안내

### 🎙️ 전체 음성 제어
모든 화면에서 음성 명령으로 화면 전환 가능:  
`"홈"` `"문자 읽기"` `"길 안내"` `"설정"`

---

## 🛠️ 기술 스택

| 분류 | 기술 |
|------|------|
| **Frontend** | React Native, Expo |
| **Navigation** | React Navigation (Bottom Tabs + Native Stack) |
| **실시간 통신** | Socket.IO (WebSocket) |
| **AI · 객체 감지** | YOLO (Python 백엔드 서버) |
| **OCR** | 커스텀 OCR 서버 (REST API) |
| **STT** | 커스텀 Speech-to-Text 서버 |
| **TTS** | expo-speech (한국어) |
| **지도 · 경로** | TMap API |
| **카메라** | expo-camera |
| **저장소** | AsyncStorage, expo-secure-store |

---

## 🏗️ 시스템 아키텍처

```
[ React Native App ]
        │
        ├─ WebSocket ──────→ [ YOLO Detection Server ]  (객체 감지)
        │                          (EC2 :5000)
        │
        ├─ REST API ───────→ [ OCR Server ]              (문자 인식)
        │                          (EC2 :5002)
        │
        ├─ REST API ───────→ [ STT Server ]              (음성→텍스트)
        │                          (EC2 :5012)
        │
        └─ REST API ───────→ [ TMap API ]                (지도·경로)
```

---

## 📱 화면 구성

```
App
├── Start (온보딩)
├── Tutorial
└── Root (하단 탭 네비게이터)
    ├── 🏠 Home          — 실시간 객체 감지
    ├── 📄 OCR           — 문자 인식
    ├── 🗺️ Navigation    — 음성 내비게이션
    │       ├── NavigationScreen
    │       ├── RouteScreen
    │       └── YoloDanger   — 위험 감지
    └── ⚙️ Setting        — 앱 설정
```

---

## 🚀 실행 방법

```bash
# 1. 저장소 클론
git clone https://github.com/hunheay123/vov-mobile-app.git
cd vov-mobile-app

# 2. 브랜치 이동
git checkout eunheay_final

# 3. 패키지 설치
npm install

# 4. 환경 변수 설정 (.env 파일 생성)
# TMAP_API_KEY=<발급받은 TMap API 키>

# 5. 앱 실행
npx expo start
```

> **사전 요구사항:** Node.js 18+, Expo Go 앱 (또는 Android/iOS 에뮬레이터)

---

## 📂 프로젝트 구조

```
vov-mobile-app/
├── App.js                  # 앱 진입점, 첫 실행 여부 분기
├── src/
│   ├── screens/
│   │   ├── HomeScreen.js       # 객체 감지 메인 화면
│   │   ├── OCRScreen.js        # 문자 인식 화면
│   │   └── navigation/
│   │       ├── NavigationScreen.js  # 내비게이션 메인
│   │       ├── RouteScreen.js       # 경로 화면
│   │       └── YoloDanger.js        # 위험 감지 화면
│   ├── components/         # 재사용 UI 컴포넌트
│   ├── hooks/              # 커스텀 훅 (카메라, 위치, 경로 계산 등)
│   ├── services/           # STT 등 외부 서비스 연동
│   ├── navigation/         # 내비게이터 설정
│   ├── utils/              # 유틸 함수 (TMap, 음성 가이드 등)
│   ├── constants/          # 상수 정의
│   └── styles/             # 공통 스타일
└── assets/                 # 아이콘, 오디오 파일
```

---

## 🤝 팀 정보

| 역할 | 담당 |
|------|------|
| **모바일 앱 개발** | [@hunheay123](https://github.com/hunheay123) |

> 이화여자대학교 캡스톤디자인 프로젝트

---

## 📄 라이선스

This project is for academic and portfolio purposes.
