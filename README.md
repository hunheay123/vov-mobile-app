리팩토링 내역

src/
│   └── navigation/
│       ├── useCamera.js         - 카메라 관련 로직
│       ├── useFavorites.js      - 즐겨찾기 관련 로직
│       ├── useLocationAddress.js - 위치/주소 관련 로직
│       ├── useNavigationGuide.js - 실시간 경로 안내 로직
│       └── useRouteCalculation.js - 경로 계산 로직
├── utils/
│   └── navigation/
│       ├── navigationUtils.js    - 네비게이션 유틸리티 함수
│       ├── tmap.js              - T맵 API 관련 함수
│       └── speechHelper.js       - 음성 안내 관련 함수
└── components/
    └── navigation/
        ├── GuideOverlay.js      - 네비게이션 오버레이 UI
        ├── FavoritesList.js     - 즐겨찾기 목록 UI
        └── SearchDestination.js  - 목적지 검색 UI




.env 파일 루트 폴더에 생성해서 해당 내용 복붙하기
->

YOLO_API_BASE_URL=http://3.37.7.103:5000
OCR_API_BASE_URL=http://3.37.7.103:5002
Auth_API_BASE_URL=http://3.37.7.103:5006
Speech_API_BASE_URL=http://3.37.7.103:5008
Favorites_API_BASE_URL=http://3.37.7.103:5010
INSTAGRAM_URL = https://www.instagram.com/vovproject_dd/
TMAP_API_KEY=PPJvzTZ1zg5PFbPCmajGn77jpjUPP3xF1X5dCzhu