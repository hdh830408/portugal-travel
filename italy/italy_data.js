// ═══════════════════════════════════════════════════════════════════════════
// 🇮🇹 ITALY TRAVEL DATA
// DAY 1 (5/23 일 · 밀라노) + DAY 2~4 (5/24~26 · 돌로미티 2박 3일) 반영 완료
// ═══════════════════════════════════════════════════════════════════════════

const APP_CONFIG = {
  country: "Italy",
  countryKo: "이탈리아",
  flag: "🇮🇹",
  title: "Italy 2027",
  dates: "May 23–28, 2027 ~",
  duration: "일정 구축 중 (DAY 1~6 밀라노·돌로미티·베네치아·토스카나)",
  year: 2027,
  tripStart: "2027-05-23",
  tripEnd: "2027-05-28",
  totalDays: 6,
  currency: "€",
  currencyName: "EUR",
  themeColor: "#1a0a00",
  accentColor: "#e8a84a",
  aiContext: "2027년 5월 23일부터 시작하는 이탈리아 여행 (DAY 1 밀라노, DAY 2~4 돌로미티, DAY 4 저녁~DAY 5 오전 베네치아, DAY 5 오후 산지미냐노, DAY 6 시에나, DAY 6 오후 발도르차·시비타 디 반뇨레쪼·오르비에토→로마 반영)"
};

const TYPE_LABELS = {
  cafe: '☕ 카페',
  dessert: '🍰 디저트',
  seafood: '🦐 해산물',
  restaurant: '🍽️ 음식점',
  budget: '🥪 가성비/간식',
  landmark: '🏛️ 랜드마크',
  church: '⛪ 성당/교회',
  viewpoint: '🌅 전망대/야경',
  square: '📍 광장/거리',
  transport: '🚆 교통/역'
};

const FOOD_TYPES = ['cafe', 'dessert', 'seafood', 'restaurant', 'budget'];
const LANDMARK_TYPES = ['landmark', 'church', 'viewpoint', 'square', 'transport'];

const PLACES = [
  // ── DAY 1: 밀라노 맛집 / 카페 / 푸드홀 ──
  {
    name: "메르카토 센트럴 밀라노",
    searchName: "Mercato Centrale Milano",
    rating: "푸드홀",
    price: "€~€€",
    hours: "오전 09:00 방문",
    type: "restaurant",
    address: "Via Giovanni Battista Sammartini 2, Milano",
    description: "중앙역 옆 대형 푸드홀. 크루아상·에스프레소 아침부터 화덕 피자, 생면 파스타, 젤라또까지 다양",
    days: ["DAY 1"]
  },
  {
    name: "잇탈리 밀라노",
    searchName: "Eataly Milano Smeraldo",
    rating: "식료품/맛집",
    price: "€€",
    hours: "11:30 경유",
    type: "restaurant",
    address: "Piazza XXV Aprile 10, Milano",
    description: "이탈리아 프리미엄 식료품 백화점. 트러플 오일, 발사믹 식초, 파스타 면, 초콜릿 기념품 쇼핑 명소",
    days: ["DAY 1"]
  },
  {
    name: "파니니 데 산티스",
    searchName: "Panini De Santis Milano",
    rating: "1964 전통",
    price: "€~€€",
    hours: "12:30 점심",
    type: "budget",
    address: "Corso Magenta / Milano (도심)",
    description: "1964년부터 운영한 밀라노 전설의 파니니 맛집. 포장해서 성 정원/샘피오네 공원 피크닉 추천",
    days: ["DAY 1"]
  },
  {
    name: "스타벅스 리저브 로스터리 밀라노",
    searchName: "Starbucks Reserve Roastery Milano",
    rating: "상징 매장",
    price: "€€",
    hours: "16:00 방문",
    type: "cafe",
    address: "Piazza Cordusio 1, Milano",
    description: "옛 우체국 개조 대형 로스터리. 구리 로스팅 기계와 프린치(Princi) 베이커리, 밀라노 한정 굿즈 인기",
    days: ["DAY 1"]
  },
  {
    name: "나빌리오 운하 아페리티보",
    searchName: "Naviglio Grande Milano",
    rating: "저녁 선택2",
    price: "€€",
    hours: "20:00~ 야경",
    type: "restaurant",
    address: "Naviglio Grande, Milano",
    description: "운하 수변 레스토랑과 펍에서 즐기는 아페리티보(식전주+핑거푸드) 및 저녁식사",
    days: ["DAY 1"]
  },

  // ── DAY 1: 밀라노 관광지 / 거리 / 전망대 ──
  {
    name: "밀라노 중앙역",
    searchName: "Milano Centrale",
    rating: "아르데코",
    price: "무료",
    hours: "09:00 시작",
    type: "transport",
    address: "Piazza Duca d'Aosta 1, Milano",
    description: "아르누보·아르데코 양식의 웅장한 역사. 내부 코나드(Conad) 마트에서 물·간식 챙기기 좋음",
    days: ["DAY 1"]
  },
  {
    name: "롬바르디 빌딩 전망대",
    searchName: "Palazzo Lombardia Milano",
    rating: "일요일 한정",
    price: "무료",
    hours: "일 10:00~18:00",
    type: "viewpoint",
    address: "Piazza Città di Lombardia 1, Milano",
    description: "39층 무료 전망대(Belvedere). 맑은 날 밀라노 시내와 알프스 능선 조망 (평일·토요일 비개방)",
    days: ["DAY 1"]
  },
  {
    name: "보스코 베르티칼레",
    searchName: "Bosco Verticale Milano",
    rating: "수직 숲",
    price: "외관 무료",
    hours: "상시 (경유)",
    type: "landmark",
    address: "Via Gaetano de Castillia 11, Milano",
    description: "스테파노 보에리 설계 '수직 숲' 친환경 고층 빌딩. 도보 이동하며 외관 감상",
    days: ["DAY 1"]
  },
  {
    name: "가에 아울렌티 광장",
    searchName: "Piazza Gae Aulenti Milano",
    rating: "신도심",
    price: "무료",
    hours: "10:30 산책",
    type: "square",
    address: "Piazza Gae Aulenti, Milano",
    description: "포르타 누오바 신도심 중심 원형 광장. 에셀룽가 마트·무지·세포라 등 현대적 쇼핑/휴식 공간",
    days: ["DAY 1"]
  },
  {
    name: "코르소 코모 거리",
    searchName: "Corso Como Milano",
    rating: "트렌디",
    price: "무료",
    hours: "11:00 산책",
    type: "square",
    address: "Corso Como, Milano",
    description: "유명 편집숍 '10 꼬르소 꼬모(10 Corso Como)' 매장과 정원 카페·갤러리가 모인 거리",
    days: ["DAY 1"]
  },
  {
    name: "가리발디 문",
    searchName: "Porta Garibaldi Milano",
    rating: "개선문",
    price: "무료",
    hours: "11:30 방문",
    type: "landmark",
    address: "Piazza XXV Aprile, Milano",
    description: "옛 밀라노 성벽의 흔적을 간직한 신고전주의 양식 개선문. 바로 옆 잇탈리(Eataly) 위치",
    days: ["DAY 1"]
  },
  {
    name: "코르소 가리발디 거리",
    searchName: "Corso Garibaldi Milano",
    rating: "로컬/아트월",
    price: "무료",
    hours: "12:00 산책",
    type: "square",
    address: "Corso Garibaldi, Milano",
    description: "구찌 아트월(Gucci ArtWall) 포토스팟과 아기자기한 인테리어 소품샵·로컬 카페 거리",
    days: ["DAY 1"]
  },
  {
    name: "스포르체스코 성",
    searchName: "Castello Sforzesco",
    rating: "르네상스",
    price: "안뜰 무료/박물관 유료",
    hours: "13:30 관람",
    type: "landmark",
    address: "Piazza Castello, Milano",
    description: "스포르차 가문의 웅장한 요새. 내부 박물관에 미켈란젤로 미완성 〈론다니니의 피에타〉 전시",
    days: ["DAY 1"]
  },
  {
    name: "샘피오네 공원",
    searchName: "Parco Sempione",
    rating: "도심 공원",
    price: "무료",
    hours: "13:30 산책",
    type: "square",
    address: "Piazza Sempione, Milano",
    description: "스포르체스코 성 뒤편 대공원. 아치형 평화의 문까지 산책 및 파니니 피크닉 추천",
    days: ["DAY 1"]
  },
  {
    name: "브랑카 타워",
    searchName: "Torre Branca Milano",
    rating: "공원 전망",
    price: "유료",
    hours: "현장 확인 (유동적)",
    type: "viewpoint",
    address: "Viale Luigi Camoens 2, Milano",
    description: "샘피오네 공원 안 철골 구조 전망 타워. 기상·요일에 따라 운영시간 유동적이므로 현장 확인 필요",
    days: ["DAY 1"]
  },
  {
    name: "산타 마리아 델레 그라치에 교회",
    searchName: "Santa Maria delle Grazie Milano",
    rating: "최후의 만찬",
    price: "예약 필수",
    hours: "15:00 예약 입장",
    type: "church",
    address: "Piazza di Santa Maria delle Grazie, Milano",
    description: "레오나르도 다빈치 〈최후의 만찬〉 벽화 보존. 15분 단위 소수 입장(공식 홈페이지 사전 예약 필수)",
    days: ["DAY 1"]
  },
  {
    name: "토리노 거리",
    searchName: "Via Torino Milano",
    rating: "중저가 쇼핑",
    price: "무료",
    hours: "15:30 이동",
    type: "square",
    address: "Via Torino, Milano",
    description: "자라·망고·풋락커·세포라 및 이탈리아 로컬 편집숍이 밀집한 두오모 방면 쇼핑 거리",
    days: ["DAY 1"]
  },
  {
    name: "밀라노 대성당",
    searchName: "Duomo di Milano",
    rating: "핵심 랜드마크",
    price: "통합권 예약 추천",
    hours: "16:30 관람",
    type: "church",
    address: "Piazza del Duomo, Milano",
    description: "135개 첨탑의 세계 최대 고딕 대성당. 두오모 테라스(루프탑) 엘리베이터 패스트트랙 및 야경 감상 추천",
    days: ["DAY 1"]
  },
  {
    name: "비토리오 에마누엘레 2세 갤러리아",
    searchName: "Galleria Vittorio Emanuele II Milano",
    rating: "유리 돔",
    price: "무료",
    hours: "17:00 관람",
    type: "landmark",
    address: "Piazza del Duomo, Milano",
    description: "19세기 유리 돔 아케이드. 중앙 바닥 토리노 황소 모자이크에 발뒤꿈치를 대고 돌면 행운 전설",
    days: ["DAY 1"]
  },
  {
    name: "스칼라좌 & 라 스칼라 광장",
    searchName: "Teatro alla Scala Milano",
    rating: "오페라 성지",
    price: "외관 무료",
    hours: "17:30 관람",
    type: "landmark",
    address: "Via Filodrammatici 2, Milano",
    description: "1778년 개관한 세계적 오페라 극장. 광장 중앙 레오나르도 다빈치와 제자들의 기념비",
    days: ["DAY 1"]
  },
  {
    name: "몬테 나폴레오네 거리",
    searchName: "Via Monte Napoleone Milano",
    rating: "4대 명품거리",
    price: "무료",
    hours: "17:40~ 산책",
    type: "square",
    address: "Via Monte Napoleone, Milano",
    description: "로로피아나·프라다·구찌·보테가베네타·샤넬·루이비통 등 최상위 하이엔드 플래그십 메인 거리",
    days: ["DAY 1"]
  },
  {
    name: "만조니 거리",
    searchName: "Via Alessandro Manzoni Milano",
    rating: "4대 명품거리",
    price: "무료",
    hours: "17:40~ 산책",
    type: "square",
    address: "Via Alessandro Manzoni, Milano",
    description: "스칼라 광장에서 이어지는 명품 대로. 엠포리오 아르마니 복합 공간과 딥티크 등 프레스티지 브랜드",
    days: ["DAY 1"]
  },
  {
    name: "델라 스피카 거리",
    searchName: "Via della Spiga Milano",
    rating: "4대 명품거리",
    price: "무료",
    hours: "17:40~ 산책",
    type: "square",
    address: "Via della Spiga, Milano",
    description: "차량 통행이 제한된 아담한 돌길. 세련된 디자이너 부티크가 많아 산책하기 가장 쾌적한 명품 거리",
    days: ["DAY 1"]
  },
  {
    name: "산탄드레아 거리",
    searchName: "Via Sant'Andrea Milano",
    rating: "4대 명품거리",
    price: "무료",
    hours: "17:40~ 산책",
    type: "square",
    address: "Via Sant'Andrea, Milano",
    description: "차분하고 클래식한 골목 분위기의 명품 거리. 미우미우·톰브라운·메종 마르지엘라 등 입점",
    days: ["DAY 1"]
  },
  {
    name: "두오모 광장 야경",
    searchName: "Piazza del Duomo Milano",
    rating: "저녁 선택1",
    price: "무료",
    hours: "20:00~ 야경",
    type: "square",
    address: "Piazza del Duomo, Milano",
    description: "[선택 1] 패션 지구 구경 후 두오모 광장으로 내려와 저녁식사 및 조명 켜진 대성당·갤러리아 야경 감상",
    days: ["DAY 1"]
  },
  {
    name: "나빌리오 운하",
    searchName: "Naviglio Grande Milano",
    rating: "저녁 선택2",
    price: "무료",
    hours: "20:00~ 야경",
    type: "viewpoint",
    address: "Naviglio Grande, Milano",
    description: "[선택 2] 지하철/트램으로 이동해 수변 조명과 활기찬 나이트라이프를 즐기는 감성 야경 코스",
    days: ["DAY 1"]
  },

  // ── DAY 2~4: 돌로미티 맛집 / 간식 / 마트 ──
  {
    name: "프롬머 알름 (전망 & 점심)",
    searchName: "Frommer Alm Welschnofen",
    rating: "🎫 곤돌라 정상",
    price: "€~€€",
    hours: "12:40~13:15 (약 35분)",
    type: "budget",
    checklist: true,
    address: "Frommer Alm, Nova Levante (Welschnofen), Dolomiti",
    description: "노바 레반테 곤돌라 정상(1,743m). 로젠가르텐·라테마르 산군 전망을 보며 점심을 해결하는 곳 (카레짜 이후 점심 시간 없음)",
    days: ["DAY 2"]
  },
  {
    name: "산타 크리스티나 저녁식사",
    searchName: "Santa Cristina Val Gardena",
    rating: "거점 식사",
    price: "€€",
    hours: "18:00~18:30",
    type: "restaurant",
    address: "Santa Cristina Val Gardena, Dolomiti",
    description: "돌로미티 2박 거점인 산타 크리스티나·오르티세이 일대 레스토랑 저녁식사",
    days: ["DAY 2", "DAY 3"]
  },
  {
    name: "세체다 상부 산장 & 간식",
    searchName: "Seceda",
    rating: "산장/간식",
    price: "€~€€",
    hours: "11:00~14:00",
    type: "budget",
    address: "Seceda, Val Gardena, Dolomiti",
    description: "콜라이저 → 페르메다 루트 이동 중 미리 챙긴 파니니·간식 또는 상부 산장 간편식",
    days: ["DAY 3"]
  },
  {
    name: "오르티세이 마을 마트 장보기",
    searchName: "Ortisei Val Gardena",
    rating: "간식 준비",
    price: "€",
    hours: "08:00~08:45",
    type: "budget",
    address: "Ortisei Val Gardena, Dolomiti",
    description: "트레치메 트레킹 중 먹을 간식·음료를 보행자 거리 인근 마트에서 미리 준비",
    days: ["DAY 4"]
  },
  {
    name: "Pizzeria Edelweiss (미주리나 호수)",
    searchName: "Pizzeria Edelweiss Misurina",
    rating: "피자/휴식",
    price: "€€",
    hours: "14:30 늦은 점심",
    type: "restaurant",
    address: "Lago di Misurina, Dolomiti",
    description: "트레치메 트레킹 후 미주리나 호수 산책과 함께 들르는 피자·식사 및 휴식 스팟",
    days: ["DAY 4"]
  },

  // ── DAY 2: 돌로미티 ① (밀라노 → 산타 크리스티나) ──
  {
    name: "카레짜 호수",
    searchName: "Lago di Carezza",
    rating: "에메랄드 호수",
    price: "호수 무료(주차 유료)",
    hours: "13:30 도착 (20분)",
    type: "viewpoint",
    address: "Lago di Carezza, Dolomiti",
    description: "벨슈노펜에서 차로 약 10분. 에메랄드·청록빛 호수 둘레길 20분 산책. 도로 건너편 유료 주차장(Parking Lake Carezza) 예약 불필요",
    days: ["DAY 2"]
  },
  {
    name: "티레스 케이블카",
    searchName: "Funivia Tires",
    rating: "🎫 패스 이용",
    price: "왕복 €26 (패스 무료)",
    hours: "5/23~5/29 08:45~17:15, 이후 08:00~18:00",
    type: "transport",
    address: "Tires, Dolomiti",
    description: "카레짜 호수 연계 옵션 리프트(일정 여유·개장 상황에 따라). 슈퍼썸머패스 적용 (2026 기준 5/23 개장)",
    days: ["DAY 2"]
  },
  {
    name: "노바 레반테 곤돌라",
    searchName: "Cabinovia Nova Levante - Malga Frommer",
    rating: "🎫 패스 구입·탑승",
    price: "패스 1일권 €67 (개별 현장확인)",
    hours: "12:15 탑승 (08:00~18:00 · 5/23개장)",
    type: "transport",
    address: "Nova Levante (Welschnofen), Dolomiti",
    description: "벨슈노펜(1,182m)→프롬머 알름(1,743m) 곤돌라. 1일차 슈퍼썸머패스 1일권 구입처이자 메인 탑승 리프트. 주차는 Parkplatz Kabinenbahn Laurin I",
    days: ["DAY 2"]
  },
  {
    name: "파소 포르도이 · 사스 포르도이 케이블카",
    searchName: "Sass Pordoi cable car",
    rating: "🎫 고산 테라스",
    price: "왕복 €32 (패스 무료)",
    hours: "15:00 목표 (09:00~17:00)",
    type: "viewpoint",
    address: "Passo Pordoi, Dolomiti",
    description: "4~5분 만에 고산 테라스(Terrazza delle Dolomiti) 등정. 5월 하순 개장 여부 및 17:00 막차 확인 필수",
    days: ["DAY 2"]
  },
  {
    name: "파소 셀라 · 사쏘룽고 곤돌라",
    searchName: "Sassolungo cable car",
    rating: "🎫 관짝 리프트",
    price: "왕복 €45 (패스 무료)",
    hours: "16:15 (08:15~17:00)",
    type: "viewpoint",
    address: "Passo Sella, Dolomiti",
    description: "셀라 산군·사쏘룽고 암벽 감상. 2인승 '관짝 리프트'는 2026 기준 5/30 개장이라 미운행 시 풍경 정차 위주(포르도이와 택일)",
    days: ["DAY 2"]
  },
  {
    name: "파소 가르데나",
    searchName: "Passo Gardena",
    rating: "드라이브 명소",
    price: "무료",
    hours: "17:30 일몰 드라이브",
    type: "viewpoint",
    address: "Passo Gardena, Val Gardena, Dolomiti",
    description: "플란 데 그랄바 갈림길에서 정상까지 약 5.8km. 셀라 산군 수직 암벽과 해 질 녘 와인딩 도로 풍경",
    days: ["DAY 2"]
  },
  {
    name: "산타 크리스티나",
    searchName: "Santa Cristina Val Gardena",
    rating: "2박 거점",
    price: "숙소 거점",
    hours: "18:30 도착",
    type: "square",
    address: "Santa Cristina Val Gardena, Dolomiti",
    description: "돌로미티 서부 2박 거점 마을. 도착 후 체크인 및 다음 날 리프트 개장 여부·하산 막차 시간 확인",
    days: ["DAY 2", "DAY 3"]
  },
  {
    name: "산타 막달레나 (Santa Maddalena)",
    searchName: "Magdalenaweg 17 39040 Funes BZ Italia",
    rating: "🌅 일몰 명소",
    price: "무료 (외곽 유료주차)",
    hours: "19:45~21:00 일몰 감상",
    type: "viewpoint",
    address: "Magdalenaweg, 17, 39040 Funes BZ, Italia",
    description: "오들레(Odle) 산군을 배경으로 산타 막달레나 성당과 초원이 펼쳐지는 돌로미티 최고 일몰 포토스팟 (체크인 후 차량 약 35~40분 이동 · 지정 주차장 이용)",
    days: ["DAY 2"]
  },

  // ── DAY 3: 돌로미티 ② (알페 디 시우시 · 세체다 · 브라이에스 호수) ──
  {
    name: "알페 디 시우시 (오르티세이 승강장)",
    searchName: "Funivia Ortisei - Alpe di Siusi",
    rating: "🎫 패스 이용",
    price: "왕복 €39 (패스 무료)",
    hours: "08:30 (08:30~17:00)",
    type: "viewpoint",
    address: "Ortisei, Val Gardena, Dolomiti",
    description: "오르티세이–알페 디 시우시 곤돌라(또는 시우시–알페 디 시우시 곤돌라)로 고원 진입. 렌터카 콤파치오(P2) 진입 시 반드시 09:00 이전 통과 필요",
    days: ["DAY 3"]
  },
  {
    name: "불라치아 텔레믹스 (F2b)",
    searchName: "Seggiovia Bullaccia",
    rating: "🎫 패스 이용",
    price: "왕복 €12.5 (패스 무료)",
    hours: "09:00~17:00 (5/22개장)",
    type: "transport",
    address: "Alpe di Siusi, Dolomiti",
    description: "알페 디 시우시 고원 연계 리프트(F2b). 초원과 파노라마 전망 감상",
    days: ["DAY 3"]
  },
  {
    name: "파노라마 체어리프트 (F2a)",
    searchName: "Panorama Sessellift",
    rating: "🎫 패스 이용",
    price: "왕복 €12.5 (패스 무료)",
    hours: "08:30~17:00 (5/22개장)",
    type: "transport",
    address: "Alpe di Siusi, Dolomiti",
    description: "알페 디 시우시 고원 연계 체어리프트(F2a). 불라치아와 함께 고원 순환",
    days: ["DAY 3"]
  },
  {
    name: "마린첸 곤돌라",
    searchName: "Seggiovia Marinzen",
    rating: "🎫 오전 선택",
    price: "왕복 €21 (패스 무료)",
    hours: "09:00~17:00 (5/1개장)",
    type: "transport",
    address: "Castelrotto, Dolomiti",
    description: "카스텔로토 주변 5월 선개장 리프트 추가 탑승 옵션 (세체다·브라이에스 일정 시간 엄수 시 선택)",
    days: ["DAY 3"]
  },
  {
    name: "레시에사 푸니쿨라",
    searchName: "Funicolare Resciesa",
    rating: "🎫 패스 이용",
    price: "패스 무료 (개별 현장확인)",
    hours: "09:00~16:00 (5/16개장)",
    type: "transport",
    address: "Ortisei, Val Gardena, Dolomiti",
    description: "오르티세이 5월 선개장 푸니쿨라. 2일차 오전 또는 3일차 아침 여유 시 연계 탑승",
    days: ["DAY 3", "DAY 4"]
  },
  {
    name: "콜라이저 승강장",
    searchName: "Funivia Col Raiser",
    rating: "🎫 패스(현장확인)",
    price: "개별 현장확인 (패스 적용)",
    hours: "11:00 (하산 ~17:00)",
    type: "transport",
    address: "Santa Cristina Val Gardena, Dolomiti",
    description: "산타 크리스티나에서 세체다 루트로 오르는 케이블카. 정상역(2,106m)에서 페르메다까지 약 1km 도보",
    days: ["DAY 3"]
  },
  {
    name: "세체다",
    searchName: "Seceda",
    rating: "🎟️ 패스 불가 구간",
    price: "대체 케이블카 왕복 €74",
    hours: "11:30~14:30",
    type: "viewpoint",
    address: "Seceda, Ortisei, Dolomiti",
    description: "돌로미티 대표 칼날 능선. 페르메다(6/20 개장 기준) 미운행 시 오르티세이–푸르네스–세체다 케이블카(별도 시간 지정 예매) 이용",
    days: ["DAY 3"]
  },
  {
    name: "브라이에스 호수",
    searchName: "Lago di Braies",
    rating: "청록 호수",
    price: "호수 무료 (P3 유료주차)",
    hours: "16:15~17:45",
    type: "viewpoint",
    address: "Lago di Braies, Dolomiti",
    description: "보트하우스와 에메랄드빛 호수 산책(1시간~1시간30분). 5월 말은 7~9월 차량통제 기간 외라 현장 P3 주차 위주(2027 규정 재확인)",
    days: ["DAY 3"]
  },

  // ── DAY 4: 돌로미티 ③ (오르티세이 → 트레치메 → 미주리나 → 베네치아) ──
  {
    name: "오르티세이 중심가",
    searchName: "Ortisei Val Gardena",
    rating: "아침 산책",
    price: "무료",
    hours: "08:00~08:45",
    type: "square",
    address: "Ortisei Val Gardena, Dolomiti",
    description: "보행자 거리 약 30분 산책 및 마트에서 트레치메 트레킹용 간식·음료 구입",
    days: ["DAY 4"]
  },
  {
    name: "푸르네스 곤돌라",
    searchName: "Funivia Ortisei - Furnes - Seceda",
    rating: "세체다 환승",
    price: "패스 불가 · 별도 티켓",
    hours: "오르티세이 → 푸르네스(1,730m)",
    type: "transport",
    address: "Furnes, Ortisei, Dolomiti",
    description: "오르티세이에서 세체다로 올라가는 1구간 곤돌라 및 중간 환승 관문 (푸르네스→세체다 2구간 연결)",
    days: ["DAY 4"]
  },
  {
    name: "플로제 곤돌라",
    searchName: "Plose Kabinenbahn",
    rating: "🎫 패스 옵션",
    price: "왕복 €30 (패스 무료)",
    hours: "5/14 개장 (3일차 경유)",
    type: "transport",
    address: "Bressanone, Dolomiti",
    description: "3일차 북·동부 이동 중 트레킹 대신 리프트 연계 시 활용 가능한 슈퍼썸머패스 구간",
    days: ["DAY 4"]
  },
  {
    name: "크론플라츠",
    searchName: "Funivia Kronplatz 1+2",
    rating: "🎫 패스 옵션",
    price: "왕복 €36 (패스 무료)",
    hours: "5/16 개장 (3일차 경유)",
    type: "transport",
    address: "Brunico, Dolomiti",
    description: "북부 브루니코 일대 대형 전망 리프트. 3일차 동선 조정 시 슈퍼썸머패스로 이용 가능",
    days: ["DAY 4"]
  },
  {
    name: "몬테 엘모 · 크로다 로사",
    searchName: "Funivia Monte Elmo",
    rating: "🎫 패스 옵션",
    price: "왕복 €33~36 (패스 무료)",
    hours: "5/23 일부 개장",
    type: "transport",
    address: "Sesto, Dolomiti",
    description: "트레치메 인근 동부 리프트 옵션(Funivia Monte Elmo / Cabinovia Croda Rossa)",
    days: ["DAY 4"]
  },
  {
    name: "트레치메 디 라바레도 (아우론조 산장)",
    searchName: "Rifugio Auronzo",
    rating: "🚨 주차 사전예약",
    price: "온라인 주차 예매 필수",
    hours: "11:30~14:30 (2.5~3h)",
    type: "landmark",
    address: "Rifugio Auronzo, Misurina, Dolomiti",
    description: "아우론조 산장 주차 온라인 사전 예약(차량번호 인식) 필수! 아우론조→라바레도 산장·고개 왕복 트레킹",
    days: ["DAY 4"]
  },
  {
    name: "미주리나 호수",
    searchName: "Lago di Misurina",
    rating: "호수 산책",
    price: "무료",
    hours: "14:30~17:00",
    type: "viewpoint",
    address: "Lago di Misurina, Dolomiti",
    description: "트레치메에서 차로 15~20분 하산. 호숫가 산책 및 Pizzeria Edelweiss 늦은 점심·휴식",
    days: ["DAY 4"]
  },
  {
    name: "코르티나 담페초",
    searchName: "Cortina d'Ampezzo",
    rating: "경유지",
    price: "무료",
    hours: "17:00 경유",
    type: "square",
    address: "Cortina d'Ampezzo, Dolomiti",
    description: "동부 돌로미티의 중심 휴양지. 미주리나 호수에서 코르티나를 지나 A27 고속도로로 베네치아 남하",
    days: ["DAY 4"]
  },
  {
    name: "베네치아 메스트레역",
    searchName: "Venezia Mestre",
    rating: "베네치아 도착",
    price: "렌터카 반납/도착",
    hours: "19:30~20:00 도착",
    type: "transport",
    address: "Venezia Mestre, Italia",
    description: "코르티나에서 A27 고속도로로 약 2시간 30분~3시간 이동 후 베네치아(메스트레역·공항) 도착",
    days: ["DAY 4"]
  },

  // ── DAY 4 저녁 & DAY 5 오전: 베네치아 맛집 ──
  {
    name: "산마르코 광장 인근 해산물 저녁",
    searchName: "Piazza San Marco Venezia",
    rating: "해산물/리조또",
    price: "€€~€€€",
    hours: "20:30~21:40",
    type: "seafood",
    address: "San Marco, Venezia",
    description: "바포레토 대운하 야경 탑승 후 산마르코 광장 인근 골목 맛집에서 해산물 파스타·리조또 저녁식사",
    days: ["DAY 4"]
  },
  {
    name: "아카데미아 인근 점심",
    searchName: "Accademia Venezia",
    rating: "점심 스팟",
    price: "€€",
    hours: "12:00 점심",
    type: "restaurant",
    address: "Dorsoduro / Accademia, Venezia",
    description: "아카데미아 다리 주변 레스토랑에서 점심식사 후 2번 바포레토로 산타루치아역(Ferrovia) 복귀",
    days: ["DAY 5"]
  },

  // ── DAY 4 저녁 & DAY 5 오전: 베네치아 관광지 / 다리 / 성당 ──
  {
    name: "베네치아 산타루치아역",
    searchName: "Stazione di Venezia Santa Lucia",
    rating: "본섬 관문",
    price: "무료",
    hours: "20:00 도착 / 12:55 복귀",
    type: "transport",
    address: "Fondamenta Santa Lucia, Venezia",
    description: "메스트레역에서 기차 약 10분 도착 및 Ferrovia 바포레토 선착장 연결 관문",
    days: ["DAY 4", "DAY 5"]
  },
  {
    name: "코스티투치오네 다리 & 스칼치 다리",
    searchName: "Ponte degli Scalzi",
    rating: "대운하 야경",
    price: "무료",
    hours: "20:00 첫 야경",
    type: "landmark",
    address: "Ponte degli Scalzi / Costituzione, Venezia",
    description: "로마 광장·산타루치아역 앞을 잇는 다리 위에서 조명 켜진 대운하의 첫 야경 감상",
    days: ["DAY 4"]
  },
  {
    name: "산마르코 광장 (베네치아)",
    searchName: "Piazza San Marco",
    rating: "핵심 광장",
    price: "무료",
    hours: "20:30 야경 / 10:20 오전",
    type: "square",
    address: "Piazza San Marco, Venezia",
    description: "밤에는 카페 플로리안 주변 야외 연주와 야경, 오전에는 시계탑·종탑·대성당 집중 관람",
    days: ["DAY 4", "DAY 5"]
  },
  {
    name: "리알토 다리",
    searchName: "Ponte di Rialto",
    rating: "대운하 명소",
    price: "무료",
    hours: "21:40 야경 / 09:00 오전",
    type: "landmark",
    address: "Ponte di Rialto, Venezia",
    description: "야경 산책 종착지이자 다음 날 오전 카 도로(Ca' d'Oro) 조망과 리알토 마켓을 잇는 상징 다리",
    days: ["DAY 4", "DAY 5"]
  },
  {
    name: "산 시메오네 피콜로 성당",
    searchName: "Chiesa di San Simeon Piccolo",
    rating: "초록색 돔",
    price: "외관 무료",
    hours: "08:30 포토스팟",
    type: "church",
    address: "Santa Croce 555, Venezia",
    description: "산타루치아역 건너편 초록색 돔 성당. 아침 햇살 속 대운하 대표 기념사진 명소",
    days: ["DAY 5"]
  },
  {
    name: "카 페사로 (외관)",
    searchName: "Ca Pesaro Venezia",
    rating: "17세기 궁전",
    price: "외관 무료",
    hours: "08:45 경유",
    type: "landmark",
    address: "Santa Croce 2076, Venezia",
    description: "아침 도보 이동 중 대운하 변을 따라 감상하는 17세기 바로크 궁전 외관",
    days: ["DAY 5"]
  },
  {
    name: "리알토 마켓",
    searchName: "Mercato di Rialto",
    rating: "전통시장",
    price: "무료",
    hours: "09:00 아침 장",
    type: "square",
    address: "Mercato di Rialto, San Polo, Venezia",
    description: "아침 장이 서서 가장 활기찬 전통시장 구경 및 건너편 고딕 건축 카 도로 조망",
    days: ["DAY 5"]
  },
  {
    name: "콘타리니 델 보볼로 궁전",
    searchName: "Scala Contarini del Bovolo",
    rating: "🎟️ 사전예약",
    price: "유료(예매 필수)",
    hours: "09:40 예약 입장",
    type: "landmark",
    address: "Corte del Maltese, San Marco 4303, Venezia",
    description: "고딕-르네상스 양식의 아름다운 나선형 계단에서 베네치아 붉은 지붕과 종탑 전망 감상",
    days: ["DAY 5"]
  },
  {
    name: "산마르코 시계탑",
    searchName: "Torre dell'Orologio Venezia",
    rating: "11시 타종",
    price: "외관 무료",
    hours: "11:00 타종 감상",
    type: "landmark",
    address: "Piazza San Marco, Venezia",
    description: "11시 정각 꼭대기 무어인 조각상의 타종 모습을 놓치지 말고 감상하세요",
    days: ["DAY 5"]
  },
  {
    name: "산마르코 종탑",
    searchName: "Campanile di San Marco",
    rating: "🎟️ 360도 전망",
    price: "유료(사전예약)",
    hours: "10:20 예약 입장",
    type: "viewpoint",
    address: "Piazza San Marco, Venezia",
    description: "엘리베이터 탑승 360도 베네치아 파노라마 전망. 대기 없이 입장하려면 온라인 사전예약 필수",
    days: ["DAY 5"]
  },
  {
    name: "산마르코 대성당",
    searchName: "Basilica di San Marco",
    rating: "🎟️ 황금 모자이크",
    price: "유료(사전예약)",
    hours: "10:20~11:15",
    type: "church",
    address: "Piazza San Marco 328, Venezia",
    description: "화려한 황금 모자이크가 압도적인 베네치아 중심 대성당. 온라인 사전 예약 필수",
    days: ["DAY 5"]
  },
  {
    name: "두칼레 궁전 (외관) & 탄식의 다리",
    searchName: "Palazzo Ducale Venezia",
    rating: "외관·포토",
    price: "외관 무료",
    hours: "11:15 관람",
    type: "landmark",
    address: "Piazza San Marco 1, Venezia",
    description: "내부 입장(1~2시간)은 생략하고 분홍빛 대리석 외관 감상 후 해안 산책로(Riva degli Schiavoni)에서 탄식의 다리 촬영",
    days: ["DAY 5"]
  },
  {
    name: "산타 마리아 델라 살루테 성당",
    searchName: "Basilica Santa Maria della Salute",
    rating: "입장 무료",
    price: "무료",
    hours: "11:30 관람",
    type: "church",
    address: "Dorsoduro 1, Venezia",
    description: "산마르코 선착장에서 1번 바포레토로 대운하 횡단 후 바로 만나는 바로크 양식 돔 성당",
    days: ["DAY 5"]
  },
  {
    name: "아카데미아 다리",
    searchName: "Ponte dell'Accademia",
    rating: "엽서 뷰",
    price: "무료",
    hours: "11:50 전망",
    type: "viewpoint",
    address: "Ponte dell'Accademia, Venezia",
    description: "살루테 성당에서 도보 5~7분. 살루테 성당과 대운하가 한눈에 들어오는 베네치아 최고 엽서 뷰",
    days: ["DAY 5"]
  },
  {
    name: "아카데미아 선착장",
    searchName: "Accademia vaporetto stop",
    rating: "바포레토 2번",
    price: "ACTV 24h권",
    hours: "12:40 복귀",
    type: "transport",
    address: "Accademia SX, Venezia",
    description: "아카데미아 인근 점심 후 2번 바포레토 탑승해 산타루치아역(Ferrovia)으로 복귀",
    days: ["DAY 5"]
  },

  // ── 토스카나 (산지미냐노 당일 코스) ──
  {
    name: "베네치아 메스트레 렌터카 픽업",
    searchName: "Venezia Mestre",
    rating: "렌터카 남하 출발",
    price: "렌터카",
    hours: "13:00 픽업 & 출발",
    type: "transport",
    address: "Mestre, Venezia",
    description: "A13 → A1 고속도로로 볼로냐·피렌체 방면 → 피렌체–시에나 고속화도로로 산지미냐노까지 약 3시간 40분(추정). 픽업 장소(공항·메스트레·로마 광장)에 따라 출발 시각 조정",
    days: ["DAY 5"]
  },
  {
    name: "고속도로 휴게소 점심",
    searchName: "Autogrill A1",
    rating: "20분 간단 식사",
    price: "€",
    hours: "15:00 휴식 (15분)",
    type: "budget",
    address: "A1 고속도로 휴게소",
    description: "13:00 출발 후 중간 휴게소에서 15분 정도만 쉬고 바로 이동. 산지미냐노 도착이 17시 전후라 17:30 마감 장소부터 봐야 하므로 휴식은 짧게",
    days: ["DAY 5"]
  },
  {
    name: "산조반니문 (Porta San Giovanni)",
    searchName: "Porta San Giovanni San Gimignano",
    rating: "13세기 성문",
    price: "무료",
    hours: "17:00 입성",
    type: "landmark",
    address: "Via San Giovanni, San Gimignano",
    description: "13세기 후반 구시가 성벽의 대표 출입구. 성문을 지나면 14세기 중세 골목과 탑들이 바로 펼쳐짐",
    days: ["DAY 5"]
  },
  {
    name: "SanGimignano1300 (미니어처)",
    searchName: "SanGimignano1300",
    rating: "중세 미니어처",
    price: "현장 확인",
    hours: "17:15 (17:30 마감 · 늦으면 생략)",
    type: "landmark",
    address: "San Gimignano 구시가",
    description: "1300년대 산지미냐노 전체 풍경을 미니어처로 재현. 막 걸어 본 골목과 탑들을 한눈에 정리",
    days: ["DAY 5"]
  },
  {
    name: "돈돌리 젤라토 (Gelateria Dondoli)",
    searchName: "Gelateria Dondoli San Gimignano",
    rating: "월드컵 우승",
    price: "€",
    hours: "17:05 방문 (17:30 마감)",
    type: "dessert",
    address: "Piazza della Cisterna, San Gimignano",
    description: "월드 젤라토 챔피언십(2006~2009) 우승 가게. 크레마 디 산타 피나(사프란·견과류), 참펠모(자몽·스파클링 와인), 피스타치오·초콜릿 추천. 17:30 마감이라 도착하자마자 먼저",
    days: ["DAY 5"]
  },
  {
    name: "Coop 슈퍼 (산지미냐노)",
    searchName: "Coop Via Baccanella 37 San Gimignano",
    rating: "장보기",
    price: "€",
    hours: "19:00 장보기 → 19:15 시에나 출발",
    type: "budget",
    address: "Via Baccanella 37, San Gimignano",
    description: "주차장 가는 길에 물·과일·간식과 화이트 와인 베르나차(Vernaccia)를 챙겨 숙소 아침·다음 날 간식 해결. 마트 마감 시간은 사전 확인",
    days: ["DAY 5"]
  },
  {
    name: "P2 주차장 (Parcheggio 2 Montemaggio)",
    searchName: "Parcheggio 2 Montemaggio San Gimignano",
    rating: "성벽 앞 주차",
    price: "2시간 €2.50 · 이후 1시간 €2",
    hours: "16:55 주차 (약 2시간 반)",
    type: "transport",
    address: "Piazzale Martiri di Montemaggio, 53037 San Gimignano SI",
    description: "성벽 바로 앞(몬테마조 광장) 유료 주차장 · 예약 불필요. 캐리어가 보이지 않게 트렁크 커버를 닫고 귀중품은 휴대",
    days: ["DAY 5"]
  },
  {
    name: "치스테르나 광장 (산지미냐노)",
    searchName: "Piazza della Cisterna San Gimignano",
    rating: "13세기 우물",
    price: "무료",
    hours: "17:05 방문",
    type: "square",
    address: "Piazza della Cisterna, San Gimignano",
    description: "1287년 지하 수조·1346년 8각형 대리석 우물이 있는 삼각형 중심 광장. 젤라토 들고 우물 앞 휴식 추천",
    days: ["DAY 5"]
  },
  {
    name: "산지미냐노 두오모 성당",
    searchName: "Collegiata di Santa Maria Assunta San Gimignano",
    rating: "프레스코 명소",
    price: "€5 (현장 구입)",
    hours: "17:30 입장 (하절기 19:30 마감 · 일 12:30 개관)",
    type: "church",
    address: "Piazza del Duomo, San Gimignano",
    description: "14세기 시에나 화파 구약·신약 벽화 연작과 도메니코 기를란다요의 산타 피나 예배당이 있는 핵심 성당(약 1시간)",
    days: ["DAY 5"]
  },
  {
    name: "토레 그로사 (Torre Grossa)",
    searchName: "Torre Grossa San Gimignano",
    rating: "선택 (일정 제외)",
    price: "유료(현장 확인)",
    hours: "이번 일정 제외 · 시간 여유 시 선택",
    type: "viewpoint",
    address: "Piazza del Duomo 2, San Gimignano",
    description: "1311년 완공, 현존 14개 탑 중 가장 높은 54m이자 유일하게 꼭대기까지 오를 수 있는 탑",
    days: ["DAY 5"]
  },
  {
    name: "로카 요새 (Rocca di Montestaffoli)",
    searchName: "Rocca di Montestaffoli San Gimignano",
    rating: "숨은 하이라이트",
    price: "무료",
    hours: "18:30 해 질 녘 전망",
    type: "viewpoint",
    address: "Via della Rocca 6, San Gimignano",
    description: "등나무 꽃 돌벽 포토스팟과 올리브 숲 위로 솟은 탑들의 스카이라인을 무료로 감상하는 뷰포인트",
    days: ["DAY 5"]
  },
  {
    name: "산지미냐노 파노라마 뷰포인트",
    searchName: "Punto Panoramico San Gimignano",
    rating: "전경 뷰",
    price: "무료",
    hours: "18:30 로카 요새와 함께",
    type: "viewpoint",
    address: "San Gimignano, Toscana",
    description: "푼토 파노라미코. 로카 요새에 이어 탁 트인 전망에서 해 질 녘 탑 스카이라인 마지막 사진",
    days: ["DAY 5"]
  },

  // ── 시에나 (전체 코스 & 대성당) ──
  {
    name: "아파트호텔 앙헬 (ApartHotel Anghel)",
    searchName: "ApartHotel Anghel Via Paolo Frajese 73 Siena",
    rating: "1박 숙소",
    price: "숙소 (예약 완료)",
    hours: "20:10 체크인 (체크인 14:00~ · 체크아웃 11:00)",
    type: "square",
    address: "Via Paolo Frajese 73, 53100 Siena",
    description: "시에나 1박 숙소(예약 완료 · 수페리어 아파트 · 무료 주차 포함). 도착이 20시 넘어 늦으니 예상 체크인 시각을 미리 알리고, 짐만 두고 바로 야경 산책",
    days: ["DAY 5"]
  },
  {
    name: "시에나 야경 저녁식사 (캄포 광장 주변)",
    searchName: "Piazza del Campo restaurants Siena",
    rating: "야경 & 저녁",
    price: "€€",
    hours: "21:00 저녁",
    type: "restaurant",
    address: "Piazza del Campo 주변, Siena",
    description: "Santa Caterina 주차장 → 에스컬레이터로 구시가 진입 후 조명 켜진 대성당·캄포 광장을 걷고 광장 주변에서 늦은 저녁. 주방 마감 시간 미리 확인",
    days: ["DAY 5"]
  },
  {
    name: "캄포 광장 주변 늦은 점심",
    searchName: "Piazza del Campo lunch Siena",
    rating: "늦은 점심",
    price: "€€",
    hours: "14:00 점심",
    type: "restaurant",
    address: "Piazza del Campo 주변, Siena",
    description: "푸블리코 궁전 관람 후 캄포 광장 주변에서 늦은 점심 → Santa Caterina 주차장 복귀 후 다음 목적지로 출발. 11시대 간식 챙기기 추천",
    days: ["DAY 6"]
  },
  {
    name: "캄포 광장 (Piazza del Campo)",
    searchName: "Piazza del Campo Siena",
    rating: "시에나의 중심",
    price: "무료",
    hours: "DAY 5 21:00 야경 / DAY 6 11:45",
    type: "square",
    address: "Piazza del Campo, Siena",
    description: "시에나 여행 코스의 상징이자 중심지. 가이아 분수, 푸블리코 궁전, 만자의 탑이 모여 있는 부채꼴 광장",
    days: ["DAY 5", "DAY 6"]
  },
  {
    name: "푸블리코 궁전 & 만자의 탑 (Torre del Mangia)",
    searchName: "Torre del Mangia Palazzo Pubblico Siena",
    rating: "시간 지정 입장",
    price: "박물관 €6 / 탑 €10 / 통합 €15",
    hours: "12:15 탑 회차 → 13:00 박물관",
    type: "viewpoint",
    address: "Piazza del Campo 1, Siena",
    description: "13세기 고딕 시청사(로렌체티 〈선정과 악정의 우의〉·마르티니 〈마에스타〉)와 이탈리아에서 두 번째로 높은 전망 탑",
    days: ["DAY 6"]
  },
  {
    name: "산 도메니코 성당 (Basilica di San Domenico)",
    searchName: "Basilica di San Domenico Siena",
    rating: "입장 무료",
    price: "무료",
    hours: "08:30 (약 40분)",
    type: "church",
    address: "Piazza San Domenico 1, Siena",
    description: "성녀 카테리나의 일생이 그려진 작품과 스테인드글라스가 볼거리이며, 언덕 위에서 시에나 마을 전경을 조망 가능",
    days: ["DAY 6"]
  },
  {
    name: "Parking Santa Caterina (시에나)",
    searchName: "Parking Santa Caterina Siena",
    rating: "ZTL 밖 주차",
    price: "유료 · 예약 불필요",
    hours: "DAY 5 21:00 / DAY 6 08:00 주차",
    type: "transport",
    address: "Via Esterna di Fontebranda, 53100 Siena SI",
    description: "ZTL 구역 진입 전 외곽 주차장. 엘리베이터로 지상 이동 후 Via Fontebranda 95 에스컬레이터로 시에나 대성당까지 올라감",
    days: ["DAY 5", "DAY 6"]
  },
  {
    name: "시에나 대성당 (Duomo di Siena)",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "OPA SI PASS",
    price: "€14 (패스)",
    hours: "09:15 입장 (약 1시간)",
    type: "church",
    address: "Piazza del Duomo 7-8, Siena",
    description: "흑백 대리석 줄무늬 기둥, 56개 바닥 모자이크(지혜의 산·시빌라 10인), 피사노 설교단, 미켈란젤로·베르니니·도나텔로 걸작이 모인 대성당",
    days: ["DAY 6"]
  },
  {
    name: "피콜로미니 도서관 (Libreria Piccolomini)",
    searchName: "Libreria Piccolomini Duomo di Siena",
    rating: "핀투리키오 10화",
    price: "OPA SI PASS 포함",
    hours: "09:15 대성당과 함께",
    type: "landmark",
    address: "Piazza del Duomo 8, Siena",
    description: "핀투리키오의 피우스 2세 일대기 10화 프레스코, 그로테스크 천장, 고대 삼미신 조각과 채색 필사본 성가집이 보존된 공간",
    days: ["DAY 6"]
  },
  {
    name: "두오모 오페라 박물관 · 파차토네 전망대",
    searchName: "Museo dell Opera del Duomo Siena",
    rating: "두초 마에스타·전망",
    price: "OPA SI PASS 포함",
    hours: "10:45 (약 1시간)",
    type: "viewpoint",
    address: "Piazza del Duomo 8, Siena",
    description: "두치오 〈마에스타〉(1308-1311) 원본, 조반니 피사노 파사드 원본 조각상, 원본 스테인드글라스 장미창 소장 및 미완성 신대성당 벽 위 Facciatone 파노라마 전망대",
    days: ["DAY 6"]
  },
  {
    name: "성 요한 세례당 (Battistero di San Giovanni)",
    searchName: "Battistero di San Giovanni Siena",
    rating: "청동 세례반·프레스코",
    price: "OPA SI PASS 포함",
    hours: "선택 · 시간 여유 시 (OPA SI PASS)",
    type: "church",
    address: "Piazza San Giovanni, Siena",
    description: "대성당 뒤편 외부 계단 아래 세례당. 야코포 델라 퀘르차 설계·도나텔로·기베르티 청동 부조의 세례반(1417~1431)과 베키에타의 〈사도신경〉 천장 프레스코",
    days: ["DAY 6"]
  },
  {
    name: "시에나 대성당 크립타 (Cripta del Duomo)",
    searchName: "Cripta del Duomo di Siena",
    rating: "13세기 지하 벽화",
    price: "OPA SI PASS 포함",
    hours: "10:15 (약 30분)",
    type: "church",
    address: "Via dei Fusari, Siena",
    description: "약 700년 봉인됐다 1999년 재발견·2003년 공개된 지하 공간. 1270~1280년대 시에나 화가들의 수태고지·예수 탄생·십자가에서 내리심 프레스코가 선명한 색으로 남아 있음",
    days: ["DAY 6"]
  },

  // ── DAY 6 오후: 시에나 출발 → 발도르차 드라이브 · 시비타 디 반뇨레쪼 · 오르비에토 → 로마 ──
  {
    name: "산퀴리코도르차 (San Quirico d'Orcia)",
    searchName: "San Quirico d'Orcia",
    rating: "발도르차 첫 관문",
    price: "무료 (외곽 주차 유료)",
    hours: "순서 ① · 체류 15~20분",
    type: "square",
    address: "San Quirico d'Orcia, SI, Toscana",
    description: "SS2(Via Cassia) 남하 후 발도르차 첫 관문. 성곽 입구와 무료 16세기 르네상스 정원 Horti Leonini 중심 가벼운 산책 (ZTL 외곽 주차)",
    days: ["DAY 6 오후"]
  },
  {
    name: "글래디에이터 전망대 (View point Gladiator)",
    searchName: "View point Gladiator SP146 San Quirico d'Orcia",
    rating: "포토 스팟",
    price: "무료",
    hours: "순서 ② · 체류 약 15분",
    type: "viewpoint",
    address: "SP146, 53027 San Quirico d'Orcia SI",
    description: "SP146 도로변 전망대. 끝없이 펼쳐진 토스카나 언덕 능선과 사이프러스 나무 풍경 촬영 (도로변 무단 정차 금지)",
    days: ["DAY 6 오후"]
  },
  {
    name: "막시무스의 집 (SS2 사이프러스 길)",
    searchName: "SS2 53023 Castiglione d'Orcia SI 2JCP+PQ",
    rating: "영화 촬영지",
    price: "무료 (외부 관람)",
    hours: "순서 ③ · 체류 약 15분 (24시간)",
    type: "landmark",
    address: "SS2, 53023 Castiglione d'Orcia SI (Plus Code: 2JCP+PQ)",
    description: "영화 〈글래디에이터〉 속 양쪽 사이프러스 나무가 뻗어 올라가는 진입로 풍경. 사유지 출입 금지, 합법 정차 후 입구 외부에서만 촬영",
    days: ["DAY 6 오후"]
  },
  {
    name: "바뇨 비뇨니 (Bagno Vignoni)",
    searchName: "Piazza delle Sorgenti Bagno Vignoni",
    rating: "핵심 온천마을",
    price: "무료 (외곽 주차 유료)",
    hours: "순서 ④ · 체류 20~30분",
    type: "square",
    address: "Piazza delle Sorgenti, Bagno Vignoni, SI",
    description: "마을 중심 광장이 거대한 직사각형 온천 수조(Piazza delle Sorgenti)로 이루어진 중세 온천 마을. 여유 시 Parco dei Mulini 전망 산책로 연결",
    days: ["DAY 6 오후"]
  },
  {
    name: "비탈레타 예배당 (Chapel Vitaleta)",
    searchName: "Cappella della Madonna di Vitaleta",
    rating: "토스카나 대표 뷰",
    price: "무료",
    hours: "순서 ⑤ · 체류 20~30분",
    type: "church",
    address: "Cappella della Madonna di Vitaleta, San Quirico d'Orcia SI",
    description: "작은 예배당 양옆으로 사이프러스가 대칭을 이루는 발도르차 대표 포토 명소. 지정 주차 후 도보 이동(비포장 구간 주의)",
    days: ["DAY 6 오후"]
  },
  {
    name: "발도르차 파노라마 뷰포인트 (SP146)",
    searchName: "View point Gladiator SP146 San Quirico d'Orcia",
    rating: "구릉 파노라마",
    price: "무료",
    hours: "순서 ⑥ · 체류 10~15분",
    type: "viewpoint",
    address: "SP146, Pienza, SI",
    description: "피엔차 방향 SP146 도로변 길목에서 발도르차 구릉과 농가 파노라마를 담는 스팟 (안전한 지정 정차 공간 이용)",
    days: ["DAY 6 오후"]
  },
  {
    name: "피엔차 (Pienza) & 귀향길 스팟",
    searchName: "Pienza Toscana",
    rating: "르네상스 소도시",
    price: "무료 (ZTL 외곽 주차)",
    hours: "순서 ⑦ · 체류 30~40분",
    type: "square",
    address: "Pienza, SI, Toscana",
    description: "성벽 산책로에서 발도르차 조망 · Gladiator Homecoming Scene 핀 확인 · 인근 Coop에서 물과 간식 보충 (ZTL 진입 금지)",
    days: ["DAY 6 오후"]
  },
  {
    name: "몬티키엘로 (Monticchiello)",
    searchName: "Monticchiello Pienza SI",
    rating: "선택 (생략 가능)",
    price: "무료",
    hours: "순서 ⑧ · 체류 15~20분 (시간 부족 시 생략)",
    type: "landmark",
    address: "Monticchiello, Pienza, SI",
    description: "피엔차 인근 언덕 마을. 성곽·골목·사이프러스 굽잇길 감상(입구 지정 주차, 시간 부족 시 생략하고 시비타로 직행)",
    days: ["DAY 6 오후"]
  },
  {
    name: "시비타 디 반뇨레쪼 (Civita di Bagnoregio)",
    searchName: "Civita di Bagnoregio",
    rating: "🎫 천공의 성",
    price: "유료 (보행교 통행료)",
    hours: "순서 ⑨ · 체류 60~90분",
    type: "landmark",
    address: "Civita di Bagnoregio, VT, Lazio",
    description: "절벽 위 중세 마을('천공의 성' 모티프). 바뇨레쪼 주차 후 1965년 보행교(Ponte di Civita, 통행료 부과)를 도보로 건너 관람",
    days: ["DAY 6 오후"]
  },
  {
    name: "오르비에토 (Orvieto)",
    searchName: "Duomo di Orvieto",
    rating: "선택 (시간 여유 시)",
    price: "구시가 무료 · 대성당 유료",
    hours: "순서 ⑩ · 체류 60~90분 (늦어지면 생략)",
    type: "church",
    address: "Piazza del Duomo, Orvieto, TR",
    description: "로마 남하 길목의 언덕 도시. 화려한 파사드의 오르비에토 대성당(Duomo di Orvieto)과 구시가지 중심 (로마 도착 지연 시 생략)",
    days: ["DAY 6 오후"]
  },
  {
    name: "로마 도착 (Le Piazze di Roma Sweet Apartment San Pietro)",
    searchName: "Le Piazze di Roma Sweet Apartment San Pietro 13 Via di San Telesforo Roma",
    rating: "로마 2박 숙소",
    price: "이동 · 주유 권장",
    hours: "순서 ⑪ · 오르비에토 출발 → 약 1.5~2h",
    type: "transport",
    address: "13 Via di San Telesforo, Aurelio, 00165 Roma",
    description: "A1 고속도로(시비타·고속도로 진입 전 주유 권장) 및 실시간 교통 확인 후 산 피에트로 인근 숙소(Le Piazze di Roma Sweet Apartment San Pietro · 체크인 14:00~20:00) 또는 렌터카 반납지 이동",
    days: ["DAY 6 오후"]
  },

  // ── 시에나 오페라 박물관 작품별 오디오북 체크리스트 (18편: 프롤로그 + 1~16 + 에필로그) ──
  {
    name: "시에나 오페라 박물관 프롤로그",
    searchName: "Museo dell Opera del Duomo Siena",
    rating: "프롤로그 · 도입",
    price: "OPA SI PASS 포함",
    hours: "전체 도입 · 해설 3분",
    type: "artwork",
    checklist: true,
    address: "Museo dell'Opera del Duomo, Piazza del Duomo 8, Siena",
    description: "미완성 신축 대성당의 오른쪽 측면 복도를 개조해 만든 시에나 오페라 박물관의 역사와 《그림이 들려주는 시에나 이야기》 전체 감상 동선 안내",
    days: ["시에나 오페라 박물관"]
  },
  {
    name: "용서의 성모",
    searchName: "Museo dell Opera del Duomo Siena",
    rating: "① 지상층 조각 갤러리",
    price: "OPA SI PASS 포함",
    hours: "도나텔로 · 약 1458년 · 해설 3분",
    type: "artwork",
    checklist: true,
    address: "Museo dell'Opera del Duomo, Piazza del Duomo 8, Siena",
    description: "원래 대성당 남쪽 '용서의 문' 위에 있던 원형 대리석 부조. 얕은 돋을새김(스치아치아토) 기법으로 그림 같은 깊이감과 성모자의 애틋한 감정을 표현한 작품",
    days: ["시에나 오페라 박물관"]
  },
  {
    name: "대성당 파사드 원본 조각상들",
    searchName: "Museo dell Opera del Duomo Siena",
    rating: "② 지상층 조각 갤러리",
    price: "OPA SI PASS 포함",
    hours: "조반니 피사노 등 · 13세기 말 · 해설 3분",
    type: "artwork",
    checklist: true,
    address: "Museo dell'Opera del Duomo, Piazza del Duomo 8, Siena",
    description: "대성당 정면 외벽을 장식하던 예언자 하박국·미리암·철학자·시빌라의 대리석 진품 조각상들. 얼굴 표정과 옷 주름을 눈높이에서 감상할 수 있음",
    days: ["시에나 오페라 박물관"]
  },
  {
    name: "두초의 스테인드글라스 장미창",
    searchName: "Museo dell Opera del Duomo Siena",
    rating: "③ 지상층 조각 갤러리",
    price: "OPA SI PASS 포함",
    hours: "두초 디 부오닌세냐 · 1287~1290년 · 해설 3분",
    type: "artwork",
    checklist: true,
    address: "Museo dell'Opera del Duomo, Piazza del Duomo 8, Siena",
    description: "지름 6m가 넘는 원본 원형 스테인드글라스. 성모의 임종·승천·대관식과 시에나 4대 수호성인, 네 복음서 저자가 배치된 초기 이탈리아 스테인드글라스 걸작",
    days: ["시에나 오페라 박물관"]
  },
  {
    name: "두초의 마에스타: 전면",
    searchName: "Museo dell Opera del Duomo Siena",
    rating: "④ 두초의 방",
    price: "OPA SI PASS 포함",
    hours: "두초 디 부오닌세냐 · 1308~1311년 · 해설 3분",
    type: "artwork",
    checklist: true,
    address: "Museo dell'Opera del Duomo, Piazza del Duomo 8, Siena",
    description: "시에나 대성당 중앙 제단을 장식하던 양면 제단화의 전면. 대리석 왕좌의 성모자를 천사 20명·사도·시에나 4대 수호성인이 둘러싼 14세기 시에나 화파 최고 걸작",
    days: ["시에나 오페라 박물관"]
  },
  {
    name: "두초의 마에스타: 후면, 예수의 수난",
    searchName: "Museo dell Opera del Duomo Siena",
    rating: "⑤ 두초의 방",
    price: "OPA SI PASS 포함",
    hours: "두초 디 부오닌세냐 · 1308~1311년 · 해설 3분",
    type: "artwork",
    checklist: true,
    address: "Museo dell'Opera del Duomo, Piazza del Duomo 8, Siena",
    description: "예루살렘 입성부터 유다의 배신, 십자가 수난과 부활까지를 26개 장면 연작으로 그려 비잔틴 양식의 경직성을 깬 서사 걸작",
    days: ["시에나 오페라 박물관"]
  },
  {
    name: "성모 마리아의 탄생",
    searchName: "Museo dell Opera del Duomo Siena",
    rating: "⑥ 두초의 방",
    price: "OPA SI PASS 포함",
    hours: "피에트로 로렌체티 · 1342년 · 해설 3분",
    type: "artwork",
    checklist: true,
    address: "Museo dell'Opera del Duomo, Piazza del Duomo 8, Siena",
    description: "성모 탄생의 순간을 중세 이탈리아 가정집 내부의 3차원 공간(선구적 원근법)과 화려한 색채로 묘사한 삼연작 제단화",
    days: ["시에나 오페라 박물관"]
  },
  {
    name: "성모자와 성인들",
    searchName: "Museo dell Opera del Duomo Siena",
    rating: "⑦ 야코포 델라 퀘르차의 방",
    price: "OPA SI PASS 포함",
    hours: "야코포 델라 퀘르차 · 1415~1420년 · 해설 3분",
    type: "artwork",
    checklist: true,
    address: "Museo dell'Opera del Duomo, Piazza del Duomo 8, Siena",
    description: "세례당 세례반을 설계한 시에나 출신 르네상스 조각가 야코포 델라 퀘르차의 우아하고 입체적인 조각 작품",
    days: ["시에나 오페라 박물관"]
  },
  {
    name: "주교의 지팡이",
    searchName: "Museo dell Opera del Duomo Siena",
    rating: "⑧ 보물실",
    price: "OPA SI PASS 포함",
    hours: "작가 미상 · 15세기 · 해설 3분",
    type: "artwork",
    checklist: true,
    address: "Museo dell'Opera del Duomo, Piazza del Duomo 8, Siena",
    description: "보물실(Sala del Tesoro)에 전시된 15세기 상아 조각 주교 지팡이. 정교한 중세 공예 세부가 돋보이는 성물",
    days: ["시에나 오페라 박물관"]
  },
  {
    name: "세례 요한의 팔 성해함",
    searchName: "Museo dell Opera del Duomo Siena",
    rating: "⑨ 보물실",
    price: "OPA SI PASS 포함",
    hours: "프란체스코 단토니오 · 1466년 · 해설 3분",
    type: "artwork",
    checklist: true,
    address: "Museo dell'Opera del Duomo, Piazza del Duomo 8, Siena",
    description: "세례 요한의 팔뼈를 보관하기 위해 제작된 화려한 금속 공예 성해함",
    days: ["시에나 오페라 박물관"]
  },
  {
    name: "베르니니가 디자인한 황금 장미",
    searchName: "Museo dell Opera del Duomo Siena",
    rating: "⑩ 보물실",
    price: "OPA SI PASS 포함",
    hours: "베르니니 디자인 · 1658년 · 해설 3분",
    type: "artwork",
    checklist: true,
    address: "Museo dell'Opera del Duomo, Piazza del Duomo 8, Siena",
    description: "교황이 시에나 대성당에 기증한 성물 중 하나로, 잔 로렌초 베르니니의 디자인으로 알려진 황금 장미(Golden Rose)",
    days: ["시에나 오페라 박물관"]
  },
  {
    name: "큰 눈의 성모",
    searchName: "Museo dell Opera del Duomo Siena",
    rating: "⑪ 큰 눈의 성모 방",
    price: "OPA SI PASS 포함",
    hours: "마에스트로 디 트레사 · 13세기 전반 · 해설 3분",
    type: "artwork",
    checklist: true,
    address: "Museo dell'Opera del Duomo, Piazza del Duomo 8, Siena",
    description: "1260년 몬타페르티 전투 직전 시에나 시민들이 승리를 기원했던 초기 중세 성모화. 강렬하고 큰 눈빛이 특징이며 3층 전시실 이름의 유래",
    days: ["시에나 오페라 박물관"]
  },
  {
    name: "겸손의 성모와 성인들",
    searchName: "Museo dell Opera del Duomo Siena",
    rating: "⑫ 큰 눈의 성모 방",
    price: "OPA SI PASS 포함",
    hours: "그레고리오 디 체코 · 1423년 · 해설 3분",
    type: "artwork",
    checklist: true,
    address: "Museo dell'Opera del Duomo, Piazza del Duomo 8, Siena",
    description: "3층 큰 눈의 성모 방 입구 모서리 벽면에 전시된 우아하고 장식적인 시에나 화파의 제단화",
    days: ["시에나 오페라 박물관"]
  },
  {
    name: "캄포 광장에서 설교하는 성 베르나르디노",
    searchName: "Museo dell Opera del Duomo Siena",
    rating: "⑬ 큰 눈의 성모 방",
    price: "OPA SI PASS 포함",
    hours: "사노 디 피에트로 · 1440년대 · 해설 3분",
    type: "artwork",
    checklist: true,
    address: "Museo dell'Opera del Duomo, Piazza del Duomo 8, Siena",
    description: "15세기 시에나 캄포 광장과 푸블리코 궁전의 모습을 생생하게 담아 역사적 사료 가치가 높은 성 베르나르디노 설교 장면",
    days: ["시에나 오페라 박물관"]
  },
  {
    name: "산 프란체스코 광장에서 설교하는 성 베르나르디노",
    searchName: "Museo dell Opera del Duomo Siena",
    rating: "⑭ 큰 눈의 성모 방",
    price: "OPA SI PASS 포함",
    hours: "사노 디 피에트로 · 1440년대 · 해설 3분",
    type: "artwork",
    checklist: true,
    address: "Museo dell'Opera del Duomo, Piazza del Duomo 8, Siena",
    description: "13번과 나란히 전시된 연작으로, 시에나 산 프란체스코 광장에서 설교하는 성 베르나르디노의 모습을 그린 작품",
    days: ["시에나 오페라 박물관"]
  },
  {
    name: "왕좌에 앉은 성모자와 성 안토니오, 성 베르나르디노",
    searchName: "Museo dell Opera del Duomo Siena",
    rating: "⑮ 알피에리 방",
    price: "OPA SI PASS 포함",
    hours: "마테오 디 조반니 · 1460년 · 해설 3분",
    type: "artwork",
    checklist: true,
    address: "Museo dell'Opera del Duomo, Piazza del Duomo 8, Siena",
    description: "3층 알피에리 방에 전시된 15세기 후반 시에나 거장 마테오 디 조반니의 작품. 섬세한 인체 표현과 르네상스풍 왕좌가 특징",
    days: ["시에나 오페라 박물관"]
  },
  {
    name: "왕좌에 앉은 성 바오로",
    searchName: "Museo dell Opera del Duomo Siena",
    rating: "⑯ 알피에리 방",
    price: "OPA SI PASS 포함",
    hours: "도메니코 베카푸미 · 1516년 · 해설 3분",
    type: "artwork",
    checklist: true,
    address: "Museo dell'Opera del Duomo, Piazza del Duomo 8, Siena",
    description: "시에나 매너리즘의 거장 베카푸미가 강한 명암 대조와 역동적인 신체 비례로 표현한 성 바오로",
    days: ["시에나 오페라 박물관"]
  },
  {
    name: "시에나 오페라 박물관 에필로그",
    searchName: "Museo dell Opera del Duomo Siena",
    rating: "에필로그 · 마무리",
    price: "OPA SI PASS 포함",
    hours: "전체 마무리 · 해설 3분",
    type: "artwork",
    checklist: true,
    address: "Museo dell'Opera del Duomo, Piazza del Duomo 8, Siena",
    description: "오페라 박물관 관람을 마치고 파차토네 전망대·캄포 광장으로 이어지는 전체 감상 정리 및 여운",
    days: ["시에나 오페라 박물관"]
  },

  // ── 시에나 성 요한 세례당 작품별 오디오북 체크리스트 (7편) ──
  {
    name: "세례반",
    searchName: "Battistero di San Giovanni Siena",
    rating: "① 세례당 정중앙",
    price: "OPA SI PASS 포함",
    hours: "도나텔로, 로렌초 기베르티, 야코포 델라 퀘르차, 조반니 디 투리노 등 · 1417~1431년",
    type: "artwork",
    checklist: true,
    address: "Battistero di San Giovanni, Piazza San Giovanni, Siena",
    description: "대리석, 청동, 금도금, 에나멜로 제작된 육각형 수조로, 6면에 세례자 요한의 생애가 묘사된 초기 르네상스 조각 걸작",
    days: ["시에나 성 요한 세례당"]
  },
  {
    name: "세례반 - 그리스도의 세례",
    searchName: "Battistero di San Giovanni Siena",
    rating: "① (세부) 세례당 정중앙 (세례반 수조)",
    price: "OPA SI PASS 포함",
    hours: "로렌초 기베르티 · 1417~1431년",
    type: "artwork",
    checklist: true,
    address: "Battistero di San Giovanni, Piazza San Giovanni, Siena",
    description: "세례자 요한이 요르단강에서 예수에게 세례를 베푸는 장면으로, 미세한 부조 높낮이로 공간의 깊이를 표현함",
    days: ["시에나 성 요한 세례당"]
  },
  {
    name: "세례반 - 헤로데의 연회",
    searchName: "Battistero di San Giovanni Siena",
    rating: "① (세부) 세례당 정중앙 (세례반 수조)",
    price: "OPA SI PASS 포함",
    hours: "도나텔로 · 1417~1431년",
    type: "artwork",
    checklist: true,
    address: "Battistero di San Giovanni, Piazza San Giovanni, Siena",
    description: "잘린 세례자 요한의 머리가 연회장에 전달되는 순간의 충격과 건축적 원근법을 극적으로 묘사함",
    days: ["시에나 성 요한 세례당"]
  },
  {
    name: "사도신경 연작 (12개 신앙 조항)",
    searchName: "Battistero di San Giovanni Siena",
    rating: "② 중앙 및 좌우 천장",
    price: "OPA SI PASS 포함",
    hours: "베키에타 (로렌초 디 피에트로) · 1447~1450년",
    type: "artwork",
    checklist: true,
    address: "Battistero di San Giovanni, Piazza San Giovanni, Siena",
    description: "기독교 신앙의 핵심 12개 장면을 사도·예언자와 함께 표현한 프레스코화",
    days: ["시에나 성 요한 세례당"]
  },
  {
    name: "성 안토니오의 기적",
    searchName: "Battistero di San Giovanni Siena",
    rating: "③ 평면도 왼쪽 위 벽 (북쪽 측랑 끝)",
    price: "OPA SI PASS 포함",
    hours: "벤베누토 디 조반니 · 약 1460년",
    type: "artwork",
    checklist: true,
    address: "Battistero di San Giovanni, Piazza San Giovanni, Siena",
    description: "말하는 아기의 기적과 성체 앞에 무릎 꿇은 당나귀 일화를 묘사한 프레스코화",
    days: ["시에나 성 요한 세례당"]
  },
  {
    name: "그리스도의 채찍질",
    searchName: "Battistero di San Giovanni Siena",
    rating: "④ 제단 왼쪽 벽면",
    price: "OPA SI PASS 포함",
    hours: "베키에타 · 15세기 중반",
    type: "artwork",
    checklist: true,
    address: "Battistero di San Giovanni, Piazza San Giovanni, Siena",
    description: "예수가 빌라도의 명령으로 로마 병사들에게 채찍질당하는 수난 장면",
    days: ["시에나 성 요한 세례당"]
  },
  {
    name: "골고타로 가는 길",
    searchName: "Battistero di San Giovanni Siena",
    rating: "⑤ 제단 오른쪽 벽면",
    price: "OPA SI PASS 포함",
    hours: "베키에타 · 15세기 중반",
    type: "artwork",
    checklist: true,
    address: "Battistero di San Giovanni, Piazza San Giovanni, Siena",
    description: "사형 선고를 받은 예수가 십자가를 지고 골고타 언덕으로 향하는 장면",
    days: ["시에나 성 요한 세례당"]
  }
  ,{
    name: "🎧 기베르티의 〈그리스도의 세례〉",
    searchName: "🎧 기베르티의 〈그리스도의 세례〉",
    rating: "🎧 오디오 가이드",
    price: "현장 확인",
    hours: "일정 확인",
    type: "landmark",
    address: "Italy",
    description: "🎧 기베르티의 〈그리스도의 세례〉 오디오 가이드",
    days: ["DAY 6 오후"]
  },

  // ── 시에나 대성당 본당 작품별 오디오북 체크리스트 (22편: 3~24번) ──
  {
    name: "정문 앞 바닥 패널 · 입문 예식",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "3 · 바닥 대리석 패널",
    price: "OPA SI PASS 포함",
    hours: "외부 바닥 · 성직자들이 새겨진 패널",
    type: "artwork",
    checklist: true,
    address: "Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "성직자들이 새겨진 외부 바닥. 대성당 정문 바로 앞에서 성당 진입 전 영적 준비와 정화를 상징하는 대리석 상감 패널",
    days: ["시에나 대성당 본당"]
  },
  {
    name: "헤르메스 트리스메기스토스 패널",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "4 · 바닥 대리석 패널",
    price: "OPA SI PASS 포함",
    hours: "조반니 디 스테파노 · 1488 · 본당 중앙 통로 1번째",
    type: "artwork",
    checklist: true,
    address: "Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "본당 중앙 통로 첫 번째 패널, 1488. 기독교 도래를 미리 알린 고대 현자로 묘사된 헤르메스 트리스메기스토스 패널",
    days: ["시에나 대성당 본당"]
  },
  {
    name: "시에나의 암늑대와 동맹 도시들",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "5 · 바닥 대리석 패널",
    price: "OPA SI PASS 포함",
    hours: "본당 중앙 통로 2번째 · 로물루스와 레무스",
    type: "artwork",
    checklist: true,
    address: "Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "시에나의 상징, 로물루스와 레무스. 가운데 SENA 문구와 암늑대, 주변 8개 동맹 도시 상징 동물이 새겨진 패널",
    days: ["시에나 대성당 본당"]
  },
  {
    name: "성수대 (안토니오 페데리기)",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "6 · 제단·예배당·조각 (공식 1번)",
    price: "OPA SI PASS 포함",
    hours: "안토니오 페데리기 · 1462~1463",
    type: "artwork",
    checklist: true,
    address: "Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "유리 원통으로 보호된 15세기 대리석 조각. 진입로 양옆에 대칭으로 선 대리석 성수대",
    days: ["시에나 대성당 본당"]
  },
  {
    name: "제국의 독수리 패널",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "7 · 바닥 대리석 패널",
    price: "OPA SI PASS 포함",
    hours: "본당 중앙 통로 3번째 · 황제파 선언",
    type: "artwork",
    checklist: true,
    address: "Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "황제파 도시 시에나의 정치적 선언. 신성로마제국을 상징하는 날개 편 독수리와 고딕 장미창 형태 문양",
    days: ["시에나 대성당 본당"]
  },
  {
    name: "쿠마에의 시빌라 (젊은 모습과 노인)",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "8 · 바닥 대리석 패널",
    price: "OPA SI PASS 포함",
    hours: "1482~1483 · 베르길리우스 목가와 메시아 예언",
    type: "artwork",
    checklist: true,
    address: "Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "베르길리우스의 목가와 메시아 예언. 10인의 시빌라 중 가장 권위 있는 예언자로 젊은 모습과 노인의 모습이 함께 묘사됨",
    days: ["시에나 대성당 본당"]
  },
  {
    name: "에리트레아의 시빌라",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "9 · 바닥 대리석 패널",
    price: "OPA SI PASS 포함",
    hours: "안토니오 페데리기 공방 · 1482",
    type: "artwork",
    checklist: true,
    address: "Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "첫 글자를 이으면 예수 그리스도가 되는 행시로 중세 기독교인에게 가장 추앙받은 시빌라 패널",
    days: ["시에나 대성당 본당"]
  },
  {
    name: "핀투리키오의 지혜의 산",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "10 · 바닥 대리석 패널",
    price: "OPA SI PASS 포함",
    hours: "핀투리키오 · 1505 · 중앙 통로",
    type: "artwork",
    checklist: true,
    address: "Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "바닥 패널 중 가장 유명한 걸작, 1505. 운명의 여신 포르투나, 험난한 산길을 오르는 현자들, 지혜의 여신과 소크라테스·크라테스 묘사",
    days: ["시에나 대성당 본당"]
  },
  {
    name: "리비아의 시빌라",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "11 · 바닥 대리석 패널",
    price: "OPA SI PASS 포함",
    hours: "귀도치오 코차렐리 · 약 1483",
    type: "artwork",
    checklist: true,
    address: "Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "SOLVS DEVS SVMMVS, 유일신 사상. 펼친 책의 유일신 명문과 선명한 그라피토 기법이 특징",
    days: ["시에나 대성당 본당"]
  },
  {
    name: "피콜로미니 제단 (미켈란젤로 조각)",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "12 · 제단·예배당·조각 (공식 2번)",
    price: "OPA SI PASS 포함",
    hours: "안드레아 브레뇨 · 미켈란젤로 조각 4점",
    type: "artwork",
    checklist: true,
    address: "Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "젊은 미켈란젤로의 조각 4점. 본당 왼쪽 제단 니치에 배치된 성 베드로·성 바오로 등 대리석 조각상",
    days: ["시에나 대성당 본당"]
  },
  {
    name: "티부르티나의 시빌라",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "13 · 바닥 대리석 패널",
    price: "OPA SI PASS 포함",
    hours: "벤베누토 디 조반니 · 약 1483",
    type: "artwork",
    checklist: true,
    address: "Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "아우구스투스 황제에게 메시아를 예언. 동방풍 터번 모자와 명판 위의 성령 비둘기가 특징",
    days: ["시에나 대성당 본당"]
  },
  {
    name: "운명의 바퀴 패널",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "14 · 바닥 대리석 패널",
    price: "OPA SI PASS 포함",
    hours: "약 1372 제작 후 복원 · 중앙 통로",
    type: "artwork",
    checklist: true,
    address: "Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "권력의 오름과 추락, 인생의 덧없음. 붉은 대리석 바퀴살에 매달린 네 인물을 통해 세속적 성공의 무상함을 전하는 패널",
    days: ["시에나 대성당 본당"]
  },
  {
    name: "보티의 성모 예배당 (베르니니)",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "15 · 제단·예배당·조각 (공식 11~13번)",
    price: "OPA SI PASS 포함",
    hours: "베르니니 · 약 1661",
    type: "artwork",
    checklist: true,
    address: "Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "1260년 몬타페르티 전투 서약의 성모. 시에나 노란 대리석 기둥과 베르니니의 성 제롬·막달라 마리아 조각이 모인 바로크 예배당",
    days: ["시에나 대성당 본당"]
  },
  {
    name: "페르시아의 시빌라",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "16 · 바닥 대리석 패널",
    price: "OPA SI PASS 포함",
    hours: "우르바노 다 코르토나 참여 · 약 1483",
    type: "artwork",
    checklist: true,
    address: "Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "가장 동방의 예언자. 하단 SIBILLA PERSICA 명문과 그리스도의 기적·구원을 가리키는 패널",
    days: ["시에나 대성당 본당"]
  },
  {
    name: "지극히 거룩한 성체 경당",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "17 · 제단·예배당·조각 (공식 9번)",
    price: "OPA SI PASS 포함",
    hours: "기도 공간 · 알레산드로 카졸라니",
    type: "artwork",
    checklist: true,
    address: "Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "별빛 천장과 〈목자들의 경배〉. 제단 오른쪽 부근에 위치한 조용한 기도 경당",
    days: ["시에나 대성당 본당"]
  },
  {
    name: "니콜라 피사노의 설교단",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "18 · 제단·예배당·조각 (공식 4번)",
    price: "OPA SI PASS 포함",
    hours: "니콜라 피사노 · 1265~1268",
    type: "artwork",
    checklist: true,
    address: "Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "1265~1268, 고딕 조각의 정점. 사자 받침 기둥, 7자유학과 베이스, 예수 수난과 최후의 심판 부조가 새겨진 팔각형 설교단",
    days: ["시에나 대성당 본당"]
  },
  {
    name: "중앙 제단과 돔 천장",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "19 · 제단·예배당·조각 (공식 7~8번)",
    price: "OPA SI PASS 포함",
    hours: "두초 장미창 · 베카푸미 · 베키에타",
    type: "artwork",
    checklist: true,
    address: "Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "두초 장미창, 베카푸미 프레스코, 청동 천사. 성가대석 목재 상감(7번)과 청동 성체 감실(8번), 발다사레 페루치 제대가 모인 중심 공간",
    days: ["시에나 대성당 본당"]
  },
  {
    name: "리카르도 페트로니 무덤 기념비",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "20 · 제단·예배당·조각 (공식 5번)",
    price: "OPA SI PASS 포함",
    hours: "티노 디 카마이노 · 1314~1318",
    type: "artwork",
    checklist: true,
    address: "Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "티노 디 카마이노, 14세기 초. 대리석 커튼을 걷어 올리는 두 천사와 고딕 천개 속 성모자상이 돋보이는 추기경 묘비",
    days: ["시에나 대성당 본당"]
  },
  {
    name: "베툴리아의 포위 · 영아 학살 패널",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "21 · 바닥 대리석 패널",
    price: "OPA SI PASS 포함",
    hours: "1473~1482 · 마테오 디 조반니 외",
    type: "artwork",
    checklist: true,
    address: "Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "바닥에서 가장 극적인 두 장면. 유딧의 적장 참수를 다룬 베툴리아의 포위와 연극 무대처럼 정교한 죄 없는 아이들의 학살 패널",
    days: ["시에나 대성당 본당"]
  },
  {
    name: "세례 요한 채플 (도나텔로)",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "22 · 제단·예배당·조각 (공식 3번)",
    price: "OPA SI PASS 포함",
    hours: "도나텔로 · 1457 · 핀투리키오 벽화",
    type: "artwork",
    checklist: true,
    address: "Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "도나텔로의 청동 세례 요한, 1457. 왼쪽 익랑 원형 채플 중앙의 청동상과 핀투리키오의 세례 요한 일대기 벽화",
    days: ["시에나 대성당 본당"]
  },
  {
    name: "전장 패널 · 교황과 황제 흉상",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "23 · 바닥 패널 · 신랑 상부",
    price: "OPA SI PASS 포함",
    hours: "붉은 대리석 전투 장면 · 172 교황 & 32 황제",
    type: "artwork",
    checklist: true,
    address: "Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "붉은 대리석 전투 장면과 흉상들. 본당 신랑 기둥 위 172명의 교황과 32명의 황제 흉상 및 대형 전장 패널",
    days: ["시에나 대성당 본당"]
  },
  {
    name: "피콜로미니 도서관 (핀투리키오)",
    searchName: "Duomo di Siena Piazza del Duomo 8",
    rating: "24 · 📚 피콜로미니 도서관",
    price: "OPA SI PASS 포함",
    hours: "핀투리키오 · 삼미신 조각 · 채색 필사본",
    type: "artwork",
    checklist: true,
    address: "Libreria Piccolomini, Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "피우스 2세 일대기 10화, 삼미신 조각. 시계 방향으로 읽는 핀투리키오 프레스코 10화와 그로테스크 천장, 채색 성가집 보존 공간",
    days: ["시에나 대성당 본당"]
  },

  // ── 피콜로미니 도서관 — 피우스 2세 일대기 10화 체크리스트 ──
  {
    name: "바젤 공의회로의 출발과 폭풍우",
    searchName: "Libreria Piccolomini Duomo di Siena",
    rating: "1화 · 오른쪽 창문 가장 가까운 첫 칸",
    price: "OPA SI PASS 포함",
    hours: "피우스 2세 일대기 1/10 · 핀투리키오",
    type: "artwork",
    checklist: true,
    address: "Libreria Piccolomini, Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "흰 말을 탄 27세 청년 에네아. 왼쪽 먹구름과 번개, 오른쪽 위 맑은 하늘이 앞날의 시련과 희망을 암시",
    days: ["피콜로미니 도서관"]
  },
  {
    name: "스코틀랜드 왕 제임스 1세 궁정의 외교관",
    searchName: "Libreria Piccolomini Duomo di Siena",
    rating: "2화 · 시계 방향 관람",
    price: "OPA SI PASS 포함",
    hours: "피우스 2세 일대기 2/10 · 핀투리키오",
    type: "artwork",
    checklist: true,
    address: "Libreria Piccolomini, Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "왕 왼쪽에서 설득하는 붉은 옷의 에네아, 원근법의 건축 배경, 아래 금빛 라틴어 비문",
    days: ["피콜로미니 도서관"]
  },
  {
    name: "황제에게 계관시인 화관을 받다 (1442)",
    searchName: "Libreria Piccolomini Duomo di Siena",
    rating: "3화 · 시계 방향 관람",
    price: "OPA SI PASS 포함",
    hours: "피우스 2세 일대기 3/10 · 1442년",
    type: "artwork",
    checklist: true,
    address: "Libreria Piccolomini, Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "왼쪽 왕좌의 프리드리히 3세, 웅장한 분홍빛 광장",
    days: ["피콜로미니 도서관"]
  },
  {
    name: "교황 에우제니오 4세에게 충성 서약 (1445)",
    searchName: "Libreria Piccolomini Duomo di Siena",
    rating: "4화 · 시계 방향 관람",
    price: "OPA SI PASS 포함",
    hours: "피우스 2세 일대기 4/10 · 1445년",
    type: "artwork",
    checklist: true,
    address: "Libreria Piccolomini, Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "교황의 발에 입 맞추는 에네아, 왼쪽 뒤 아치 너머 사제 서품 장면",
    days: ["피콜로미니 도서관"]
  },
  {
    name: "황제와 약혼녀 엘레오노라의 만남 (1452)",
    searchName: "Libreria Piccolomini Duomo di Siena",
    rating: "5화 · 시계 방향 관람",
    price: "OPA SI PASS 포함",
    hours: "피우스 2세 일대기 5/10 · 1452년",
    type: "artwork",
    checklist: true,
    address: "Libreria Piccolomini, Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "시에나 카몰리아 성문 밖, 두 사람 손을 맞잡아 주는 에네아. 이 장면은 와인 라벨에도 쓰임",
    days: ["피콜로미니 도서관"]
  },
  {
    name: "추기경 승품, 붉은 모자를 받다 (1456)",
    searchName: "Libreria Piccolomini Duomo di Siena",
    rating: "6화 · 시계 방향 관람",
    price: "OPA SI PASS 포함",
    hours: "피우스 2세 일대기 6/10 · 1456년",
    type: "artwork",
    checklist: true,
    address: "Libreria Piccolomini, Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "교황 칼리스토 3세가 붉은 모자를 씌우는 장면, 밀도 높은 군중 묘사",
    days: ["피콜로미니 도서관"]
  },
  {
    name: "교황 피우스 2세 등극 대관식 (1458)",
    searchName: "Libreria Piccolomini Duomo di Siena",
    rating: "7화 · 시계 방향 관람",
    price: "OPA SI PASS 포함",
    hours: "피우스 2세 일대기 7/10 · 1458년",
    type: "artwork",
    checklist: true,
    address: "Libreria Piccolomini, Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "삼중관을 쓰고 가마에 앉은 교황, 뒤로 길게 이어지는 대리석 기둥의 원근법",
    days: ["피콜로미니 도서관"]
  },
  {
    name: "만토바 공의회 연설 (1459)",
    searchName: "Libreria Piccolomini Duomo di Siena",
    rating: "8화 · 시계 방향 관람",
    price: "OPA SI PASS 포함",
    hours: "피우스 2세 일대기 8/10 · 1459년",
    type: "artwork",
    checklist: true,
    address: "Libreria Piccolomini, Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "오스만 제국에 맞선 십자군 결의, 오른쪽 왕좌의 피우스 2세와 기록하는 서기들",
    days: ["피콜로미니 도서관"]
  },
  {
    name: "시에나의 성녀 카타리나 시성 (1461)",
    searchName: "Libreria Piccolomini Duomo di Siena",
    rating: "9화 · 시계 방향 관람",
    price: "OPA SI PASS 포함",
    hours: "피우스 2세 일대기 9/10 · 1461년",
    type: "artwork",
    checklist: true,
    address: "Libreria Piccolomini, Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "흰 수도복의 성체 앞에서 촛불을 든 시민과 수도자들",
    days: ["피콜로미니 도서관"]
  },
  {
    name: "안코나 항구에서의 서거 (1464)",
    searchName: "Libreria Piccolomini Duomo di Siena",
    rating: "10화 · 첫 창문 바로 왼쪽",
    price: "OPA SI PASS 포함",
    hours: "피우스 2세 일대기 10/10 · 1464년",
    type: "artwork",
    checklist: true,
    address: "Libreria Piccolomini, Duomo di Siena, Piazza del Duomo 8, Siena",
    description: "가마에 앉아 항구를 바라보는 교황, 중앙의 외로운 나무가 고독한 삶을 상징, 1화의 바다와 수미상관",
    days: ["피콜로미니 도서관"]
  }
];

// ─────────────────────────────────────────────
// 🎧 체크리스트 전용 테마 컬렉션 (일정 탭 외 별도 오디오북 섹션)
// ─────────────────────────────────────────────
const CHECKLIST_COLLECTIONS = [
  {
    key: "시에나 오페라 박물관",
    date: "5/28 · 약 54분",
    title: "🏛️ 시에나 오페라 박물관 — 《그림이 들려주는 시에나 이야기》 (프롤로그·16작품·에필로그)"
  },
  {
    key: "시에나 성 요한 세례당",
    date: "5/28 · 7개 작품",
    title: "⛲ 시에나 성 요한 세례당 — 주요 작품별 오디오 가이드 체크리스트"
  },
  {
    key: "시에나 대성당 본당",
    date: "5/28 · 22개 항목",
    title: "⛪ 시에나 대성당 본당 — 바닥 패널·제단·조각·피콜로미니 도서관 (3~24번)"
  },
  {
    key: "피콜로미니 도서관",
    date: "5/28 · 10화",
    title: "📚 피콜로미니 도서관 — 피우스 2세 일대기 10화 (시계 방향)"
  }
];

// ─────────────────────────────────────────────
// 📅 일정 데이터 (ITINERARY)
// ─────────────────────────────────────────────
const ITINERARY = [
  {
    day: "DAY 1",
    date: "5/23 (일)",
    title: "🏛️ 밀라노 — 중앙역 · 신도심 · 성 · 최후의 만찬 · 두오모 · 야경",
    schedule: [
      { time: "09:00", activity: "🚆 밀라노 중앙역 (아르데코 역사·Conad 마트) & 🍕 메르카토 센트럴 푸드홀 아침식사" },
      { time: "10:00", activity: "🏙️ 롬바르디 빌딩 전망대 (일요일 한정 39층 무료 개방!)" },
      { time: "경유", activity: "🌳 보스코 베르티칼레 ('수직 숲' 빌딩 외관 감상하며 도보 이동)" },
      { time: "10:30", activity: "⛲ 가에 아울렌티 광장 (포르타 누오바 신도심 광장 산책·쇼핑)" },
      { time: "11:00", activity: "🛍️ 코르소 코모 거리 (10 꼬르소 꼬모 편집숍·정원 카페)" },
      { time: "11:30", activity: "🏛️ 가리발디 문 & 🛒 잇탈리(Eataly) 식료품 기념품 쇼핑" },
      { time: "12:00", activity: "🎨 코르소 가리발디 거리 (구찌 아트월·로컬 상점 산책)" },
      { time: "12:30", activity: "🥪 점심: 파니니 데 산티스 (1964년 전통 파니니 포장 → 성/공원 피크닉)" },
      { time: "13:30", activity: "🏰 스포르체스코 성(피에타) · 🌲 샘피오네 공원 · 🗼 브랑카 타워" },
      { time: "15:00", activity: "🎟️ 산타 마리아 델레 그라치에 교회 — 다빈치 〈최후의 만찬〉 (사전예약 필수)" },
      { time: "15:30", activity: "🛍️ 토리노 거리 (중저가 쇼핑하며 두오모 방면 이동)" },
      { time: "16:00", activity: "☕ 스타벅스 리저브 로스터리 밀라노 (구 우체국 개조 매장 구경·테이크아웃)" },
      { time: "16:30", activity: "⛪ 밀라노 대성당(Duomo) — 고딕 성당 & 테라스 루프탑 관람" },
      { time: "17:00", activity: "🏛️ 비토리오 에마누엘레 2세 갤러리아 (유리 돔 & 토리노 황소 모자이크)" },
      { time: "17:30", activity: "🎭 스칼라좌 & 라 스칼라 광장 (다빈치 기념비)" },
      { time: "17:40~", activity: "💎 밀라노 패션 지구 4대 명품 거리 (몬테 나폴레오네 · 만조니 · 델라 스피카 · 산탄드레아)" },
      { time: "20:00~", activity: "🌃 저녁식사 & 야경 (택1: [선택1] 두오모 광장 야경 / [선택2] 나빌리오 운하 아페리티보)" }
    ],
    tips: [
      "💡 일요일 방문 포인트: 평일·토요일엔 닫혀 있는 롬바르디 빌딩 39층 무료 전망대(10:00~18:00)를 오전에 꼭 들르세요.",
      "🚇 교통권 활용: 큰 틀에서 도보 가능하지만 체력 안배를 위해 밀라노 ATM 1일권(24시간권) 또는 컨택리스 해외결제 카드 탭 결제로 지하철·트램 병행 추천.",
      "🎟️ 예약 우선순위: 1순위 〈최후의 만찬〉(약 3개월 전 분기별 오픈), 2순위 밀라노 대성당 통합권(성당+테라스 엘리베이터 패스트트랙).",
      "🛍️ 일요일 참고: 주요 백화점·대형 매장은 일요일 정상 영업이 많지만 일부 개인 부티크·로컬 식당은 일요일 휴무일 수 있어 구글맵 확인 필수."
    ],
    transport: "🚶 위(중앙역·신도심)에서 아래(두오모·명품거리)로 내려오는 도보 + 🚇 ATM 대중교통(지하철/트램)"
  },
  {
    day: "DAY 2",
    date: "5/24 (월)",
    title: "🏔️ 돌로미티 ① — 밀라노 출발 → 벨슈노펜 · 카레짜 · 포르도이 · 셀라 · 가르데나 → 산타 크리스티나 → 산타 막달레나 일몰",
    schedule: [
      { time: "08:30", activity: "🚗 밀라노 중앙역 렌터카 픽업 & A4→A22 고속도로 북상 출발 (약 3시간 30분~4시간)" },
      { time: "12:15", activity: "🎫 벨슈노펜(노바 레반테) 매표소 · 슈퍼썸머패스 1일권 구입 (성인 €67) → 곤돌라 탑승" },
      { time: "12:30", activity: "🚠 노바 레반테 → 프롬머 알름 곤돌라 🎫 (약 10분) · 정상 전망 & 점심 (약 35분) 후 하산" },
      { time: "13:30", activity: "💧 카레짜 호수 산책 (벨슈노펜에서 차로 약 10분 · 20분 산책)" },
      { time: "13:50", activity: "🚗 카레짜 출발 → 카나제이 통과 → 파소 포르도이 이동 (약 1시간 10분 추정)" },
      { time: "15:00", activity: "🚠 파소 포르도이 · 사스 포르도이 케이블카 🎫 (4~5분 고산 테라스 / 17:00 막차)" },
      { time: "16:15", activity: "⛰️ 파소 셀라 & 사쏘룽고 '관짝 리프트' 🎫 (5/30 개장 기준이라 미개장 시 풍경 정차·포르도이 택일)" },
      { time: "17:30", activity: "🚗 파소 가르데나 드라이브 (플란 데 그랄바 갈림길→정상 5.8km, 늦은 오후 전망)" },
      { time: "18:30", activity: "🏨 산타 크리스티나 숙소 도착·체크인 (짐 정리 및 간단 정비 후 일몰 이동 준비)" },
      { time: "19:30", activity: "🌅 산타 막달레나 일몰 감상 (Magdalenaweg, 17, 39040 Funes BZ · 숙소에서 차로 약 35~40분, 5월 말 일몰 ~20:50)" },
      { time: "21:15", activity: "🍽️ 산타 크리스티나 복귀 · 저녁식사 & 휴식 (내일 리프트 개장/막차 확인)" }
    ],
    tips: [
      "🅿️ 벨슈노펜 케이블카 주차장(Parkplatz Kabinenbahn Laurin I)·카레짜 호수(Parking Lake Carezza)·포르도이/셀라/가르데나 고개는 사전 예약 없이 현장 주차 이용",
      "🎫 슈퍼썸머패스 적용: 노바 레반테(5/23개장, 08:00~18:00), 사스 포르도이(5월하순), 사쏘룽고(5/30개장 기준이라 미운행 가능성 주의)",
      "🥪 점심은 프롬머 알름 정상에서 해결하세요. 카레짜 이후에는 점심 시간을 따로 잡지 않았습니다.",
      "⚠️ 프롬머 알름에서 1A 트레일로 20분 거리의 König Laurin 케이블카(콜른 산장 방면)는 2026 기준 5/30 개장이라 5/24에는 닫혀 있을 수 있습니다.",
      "🌅 산타 막달레나 일몰: 체크인 후 차로 약 35~40분(Magdalenaweg, 17, 39040 Funes BZ) 이동. 마을 안쪽 차량 통제(거주자 전용) 구역 진입을 피하고 지정 주차 후 도보 이동하세요(일몰 후 야간 산길 운전 주의)."
    ],
    transport: "🚗 렌터카 (밀라노 → A4/A22 → 돌로미티 서부 → 푸네스 계곡 산타 막달레나) · 🏨 산타 크리스티나 숙소 (1/2박)"
  },
  {
    day: "DAY 3",
    date: "5/25 (화)",
    title: "🏔️ 돌로미티 ② — 알페 디 시우시(불라치아·파노라마·마린첸·레시에사) → 세체다 → 브라이에스 호수",
    schedule: [
      { time: "08:30", activity: "🚠 알페 디 시우시 (오르티세이 곤돌라 또는 시우시 곤돌라) & 불라치아(F2b)·파노라마(F2a) 고원 리프트 연계 🎫" },
      { time: "오전 선택", activity: "🚡 [선택] 마린첸 곤돌라 & 레시에사 푸니쿨라 🎫 (5월 선개장 리프트, 11:00 이동 시간 엄수)" },
      { time: "11:00", activity: "🚠 세체다 (콜라이저 곤돌라 → 도보 1km → 페르메다 체어리프트) 🎫🎟️ & 간단 점심" },
      { time: "대체안", activity: "🎟️ [페르메다 미운행 시] 오르티세이–푸르네스–세체다 케이블카 (패스 불가 · 별도 시간 지정 예매)" },
      { time: "14:30", activity: "🚗 세체다 하산(막차 ~17:00 주의) & 브라이에스 호수 이동 (약 1시간 30분~40분 추정)" },
      { time: "16:15", activity: "💧 브라이에스 호수 (P3 유료 주차 · 보트하우스 & 포토스팟 1시간~1시간 30분 산책)" },
      { time: "18:00", activity: "🏨 산타 크리스티나 숙소 복귀 & 저녁식사 (다음 날 트레치메 짐 정리)" }
    ],
    tips: [
      "🚗 알페 디 시우시 차량 진입: 렌터카로 콤파치오(P2)까지 올라가려면 주간 통제(09:00~17:00) 전 09:00 이전 진입 필수! 곤돌라 이용 시 시간 자유",
      "🎟️ 슈퍼썸머패스 불가 구간: 오르티세이–푸르네스–세체다(왕복 €74) 및 페르메다는 별도 티켓 필요 (페르메다는 6/20 개장 기준이라 5월 말 대체안 대비)",
      "⏰ 리프트 막차 주의: 세체다 하산 막차(17:00 전후)와 알페 디 시우시 케이블카 막차 시간을 반드시 확인하세요.",
      "🎫 패스 구입처: 1일차에 1일권을 샀다면 이날 오르티세이·콜라이저 매표소 또는 온라인(My Dolomiti 샵)에서 다시 구입합니다.",
      "🧥 고지대 리프트 상부(세체다 등)는 바람이 차고 잔설이 남을 수 있어 경량 패딩·방풍 자켓 필수"
    ],
    transport: "🚗 렌터카 + 🚠 고원 리프트/케이블카 · 🏨 산타 크리스티나 숙소 (2/2박)"
  },
  {
    day: "DAY 4",
    date: "5/26 (수)",
    title: "🏔️ 돌로미티 ③ → 🎭 베네치아 — 오르티세이 → 트레치메 → 미주리나 호수 → 베네치아",
    schedule: [
      { time: "08:00", activity: "🚶 [선택] 오르티세이 중심가 산책 & 마트 장보기(트레치메 간식) · 여유 시 레시에사 🎫" },
      { time: "09:00", activity: "🚗 체크아웃 & 트레치메 방면 출발 (약 2시간 30분 · 경로 조정 시 플로제/크론플라츠/몬테 엘모 🎫)" },
      { time: "11:30", activity: "🥾 트레치메 디 라바레도 트레킹 🚨 (아우론조 산장 주차 사전예약 필수 · 라바레도 고개 왕복 2.5~3h)" },
      { time: "14:30", activity: "🍕 미주리나 호수 이동(15~20분) · 호수 산책 & Pizzeria Edelweiss 늦은 점심" },
      { time: "17:00", activity: "🚗 코르티나 담페초 경유 → A27 고속도로 남하 → 베네치아(메스트레역·공항) 이동 (2.5~3h)" },
      { time: "20:00", activity: "🚆 베네치아 산타루치아역 도착(기차 10분/로마광장 주차) & 코스티투치오네·스칼치 다리 대운하 첫 야경" },
      { time: "20:30", activity: "🚤 바포레토 야경 탑승(Ferrovia 1·2번) → 산마르코 광장 & 🦐 인근 골목 해산물 파스타/리조또 저녁" },
      { time: "21:40", activity: "🌙 산마르코 광장(플로리안 연주·성당/두칼레 외관) → 골목 산책 → 리알토 다리 야경 후 복귀" }
    ],
    tips: [
      "🚨 아우론조 산장 주차장: 온라인 사전 예약(차량 번호판 등록) 없으면 진입 불가! 5월 말 잔설로 도로 개통 지연 변수 출발 직전 재확인",
      "🧳 이동일 캐리어 보관 주의: 트렁크에 짐을 싣고 주차장을 거치므로 트렁크 커버가 닫히는 차량 이용 & 귀중품 휴대 필수",
      "🎫 슈퍼썸머패스: 리프트를 5/24·5/25 이틀만 탄다면 1일권 2장(€134)이 4일 중 3일권(€145)보다 저렴합니다. 이날(5/26)도 플로제·크론플라츠·몬테 엘모 등을 탈 때만 3일권이 유리합니다.",
      "🚤 바포레토 ACTV 24시간권(1일권): 5/26 밤 첫 탑승부터 5/27 낮 복귀까지 총 3~4회 탑승하므로 24시간권이 가장 경제적입니다."
    ],
    transport: "🚗 렌터카(돌로미티→베네치아) + 🚆 기차(메스트레→산타루치아 10분) + 🚤 바포레토(1·2번)"
  },
  {
    day: "DAY 5",
    date: "5/27 (목)",
    title: "🛶 베네치아 본섬 오전 압축 투어 — 산 시메오네 · 리알토 · 보볼로 · 산마르코 · 살루테 · 아카데미아",
    schedule: [
      { time: "08:30", activity: "⛪ 산 시메오네 피콜로 성당(초록색 돔 포토스팟) & 🏛️ 카 페사로 외관 도보 이동" },
      { time: "09:00", activity: "🛒 리알토 마켓(아침 전통시장 · 카 도로 조망) & 🌉 리알토 다리 횡단" },
      { time: "09:40", activity: "🎟️ 콘타리니 델 보볼로 궁전 (나선형 계단 · 베네치아 붉은 지붕 전망 / 사전예약 필수)" },
      { time: "10:20", activity: "🎟️ 산마르코 광장 · 종탑(리프트 360도 전망) · 대성당(황금 모자이크) & 11시 정각 시계탑 타종" },
      { time: "11:15", activity: "🏛️ 두칼레 궁전(내부 생략, 분홍 대리석 외관) & 해안 산책로 따라 📸 탄식의 다리" },
      { time: "11:30", activity: "🚤 1번 바포레토 대운하 횡단 → ⛪ 살루테 성당(무료) → 도보 5~7분 🌅 아카데미아 다리 엽서 뷰" },
      { time: "12:00", activity: "🍽️ 아카데미아 인근 점심식사 (40분)" },
      { time: "12:40", activity: "🚤 아카데미아 선착장에서 2번 바포레토 탑승 → 산타루치아역(Ferrovia) 복귀 → 메스트레 이동" },
      { time: "13:00", activity: "🚗 베네치아 메스트레 렌터카 픽업 & 남하 출발 (A13→A1, 약 3시간 40분)" },
      { time: "15:00", activity: "🥪 고속도로 휴게소 짧은 휴식·간식 (15분)" },
      { time: "16:55", activity: "🅿️ 산지미냐노 P2 주차장 → 몬테마조 광장 (2시간 €2.50, 이후 시간당 €2)" },
      { time: "17:00", activity: "🏰 산조반니문 입성 → 치스테르나 광장으로 바로 이동" },
      { time: "17:05", activity: "⛲ 치스테르나 광장 · 🍨 돈돌리 젤라또 (17:30 마감 → 도착 즉시!)" },
      { time: "17:15", activity: "🏘️ SanGimignano1300 미니어처 (17:30 마감 · 입장 마감 임박 — 늦으면 생략)" },
      { time: "17:30", activity: "🎟️ 산지미냐노 두오모(Collegiata) — 14세기 프레스코 · €5 · 약 1시간" },
      { time: "18:30", activity: "🌇 로카 요새 & 푼토 파노라미코 (무료 · 해 질 녘 스카이라인)" },
      { time: "19:00", activity: "🛒 Coop 장보기 (물·간식·베르나차 와인) → 19:15 시에나 출발" },
      { time: "20:10", activity: "🏨 시에나 아파트호텔 앙헬 체크인 (차로 45~50분 · 늦은 체크인 사전 연락)" },
      { time: "21:00", activity: "🌙 Santa Caterina 주차 → 에스컬레이터 → 캄포 광장·대성당 야경 & 저녁식사" }
    ],
    tips: [
      "🎟️ 예약 필수 3곳: 산마르코 대성당 · 산마르코 종탑 · 콘타리니 델 보볼로 궁전은 반드시 시간대별 사전 예매 필요!",
      "⏱️ 선택과 집중: 오전 반나절 압축 일정이므로 아르세날레, 산 조르조 마조레 성당, 페기 구겐하임, 아카데미아 미술관 내부 관람은 과감히 생략하세요.",
      "🚤 바포레토 24시간권: 전날 밤(20:30) 개시했다면 12:40 복귀까지 추가 비용 없이 무제한 탑승 가능합니다.",
      "⏰ 13:00 출발 → 산지미냐노 17시 전후 도착: 17:30에 닫는 돈돌리 젤라또부터 가고, SanGimignano1300은 입장이 어려우면 과감히 생략하세요. 휴게소 휴식은 짧게.",
      "🍨 산지미냐노: 17:30에 닫는 돈돌리 젤라또·SanGimignano1300부터. 두오모는 하절기 19:30, 11~3월 17:00 마감 · 일요일 12:30 개관. 토레 그로사는 시간상 제외.",
      "🚫 시에나 ZTL: 내비 목적지는 항상 Parcheggio Santa Caterina — 구시가 안쪽 진입 시 카메라 단속 과태료."
    ],
    transport: "🚶 베네치아 도보 + 🚤 바포레토 → 🚗 렌터카 (메스트레 → A13·A1 → 산지미냐노 → 시에나 45~50분)"
  },
  {
    day: "DAY 6",
    date: "5/28 (금)",
    title: "🏰 시에나 — 산 도메니코 · 대성당 구역 · 캄포 광장 · 만자의 탑 · 푸블리코 궁전",
    schedule: [
      { time: "08:00", activity: "🧳 체크아웃 → Parcheggio Santa Caterina 주차 (ZTL 외곽 · 짐은 트렁크에)" },
      { time: "08:30", activity: "⛪ 산 도메니코 성당 (무료 · 카테리나 성유물·스테인드글라스 · 언덕 위 전망)" },
      { time: "09:15", activity: "🎫 시에나 대성당 + 피콜로미니 도서관 (OPA SI PASS 바우처 교환 후 입장 · 약 1시간)" },
      { time: "10:15", activity: "🎫 두오모 지하묘지 Cripta (700년 봉인됐던 13세기 프레스코 · 약 30분)" },
      { time: "10:45", activity: "🎫 오페라 박물관 (두치오 〈마에스타〉) & Facciatone 전망대 (약 1시간)" },
      { time: "11:45", activity: "⛲ 캄포 광장 & 가이아 분수 — 도착 즉시 만자의 탑 12:15 회차 확보" },
      { time: "12:15", activity: "🎟️ 만자의 탑 (€10 · 계단 약 400개 · 시간 지정 입장)" },
      { time: "13:00", activity: "🎟️ 푸블리코 궁전 박물관 (€6 · 탑 통합 €15 · 로렌체티·마르티니 벽화)" },
      { time: "14:00", activity: "🍝 캄포 광장 주변 늦은 점심 → Santa Caterina 주차장 복귀 & 다음 목적지 출발" }
    ],
    tips: [
      "🎫 OPA SI PASS(연속 3일): 대성당·피콜로미니 도서관·지하묘지·오페라 박물관·Facciatone·세례당·산 베르나르디노 오라토리오. 온라인 바우처는 Piazza del Duomo 7 매표소에서 실물 교환.",
      "🎟️ 만자의 탑은 회차별 인원 제한(약 45분 간격) — 탑 €10 · 박물관 €6 · 통합 €15. 시간을 미리 잡아 두세요.",
      "🧭 내리막 동선: 가장 높은 산 도메니코 → 대성당 구역 → 캄포 광장 → 만자의 탑 순서로 오르막 부담 최소화.",
      "👗 대성당은 어깨·무릎 가리는 복장 필수, 일요일 오전은 미사로 입장 제한 가능 · 폐장 30분 전 입장 마감.",
      "🧳 짐은 트렁크 커버를 닫고 귀중품은 휴대. 점심이 늦으니 11시대 간식 챙기기."
    ],
    transport: "🚶 시에나 구시가 도보 (Santa Caterina 주차장 ↔ 에스컬레이터) → 🚗 발도르차 출발"
  },
  {
    day: "DAY 6 오후",
    date: "5/28 (금 오후)",
    title: "🌾 발도르차 드라이브 · 시비타 디 반뇨레쪼 · 오르비에토 → 로마",
    schedule: [
      { time: "출발", activity: "🚗 시에나 Santa Caterina 주차장 출발 → SS2 남하 (트렁크 커버 닫고 귀중품 휴대 필수)" },
      { time: "순서 ①", activity: "🏘️ 산퀴리코도르차 (San Quirico d'Orcia) — 성곽 입구 · Horti Leonini 무료 정원 산책 (체류 15~20분 · ZTL 외곽 주차)" },
      { time: "순서 ②", activity: "🌾 글래디에이터 전망대 (View point Gladiator · SP146) — 사이프러스·구릉 풍경 촬영 (약 15분 · 무단 정차 금지)" },
      { time: "순서 ③", activity: "🎬 막시무스의 집 (SS2 사이프러스 길 · 2JCP+PQ) — 사유지 진입 금지, 외부 촬영 (약 15분)" },
      { time: "순서 ④", activity: "♨️ 바뇨 비뇨니 (Bagno Vignoni) — Piazza delle Sorgenti 온천 수조 · Parco dei Mulini 방향 전망 (20~30분 · 우선 방문)" },
      { time: "순서 ⑤", activity: "⛪ 비탈레타 예배당 (Chapel Vitaleta) — 사이프러스 대칭 예배당 (20~30분 · 우선 방문 · 지정 주차 후 도보)" },
      { time: "순서 ⑥", activity: "📸 발도르차 파노라마 뷰포인트 (SP146 구간) — 구릉·농가 파노라마 촬영 (10~15분)" },
      { time: "순서 ⑦", activity: "🏛️ 피엔차 (Pienza) & 귀향길 스팟 — 성벽 산책로 조망 · Coop 물/간식 보충 (30~40분 · ZTL 외곽 주차)" },
      { time: "순서 ⑧", activity: "🌿 [선택] 몬티키엘로 (Monticchiello) — 성곽·골목 (15~20분 · 시간 부족 시 생략하고 시비타 직행)" },
      { time: "순서 ⑨", activity: "🎫 시비타 디 반뇨레쪼 (Civita di Bagnoregio) — 보행교(Ponte di Civita) 건너 절벽 위 중세 마을 관람 (60~90분 · 통행료/운동화)" },
      { time: "순서 ⑩", activity: "⛪ [선택] 오르비에토 (Orvieto) — 오르비에토 대성당 · 구시가지 (60~90분 · 로마 도착 늦어지면 생략)" },
      { time: "순서 ⑪", activity: "🚗 오르비에토 출발 → 로마 도착 (A1 고속도로 전 주유 권장 · 약 1시간 30분~2시간 → 산 피에트로 숙소 20시 전 체크인·렌터카 반납)" }
    ],
    tips: [
      "🧳 렌터카 주차 & 짐 주의: 도로변(SS146·SS2) 무단 정차를 피하고, 로마 이동일 캐리어가 실려 있으니 트렁크 커버를 반드시 닫고 귀중품은 휴대하세요.",
      "⏱️ 우선순위 조절: 시간이 부족하면 몬티키엘로(⑧) 생략, 더 늦어지면 오르비에토(⑩)는 생략합니다. 바뇨 비뇨니(④)·비탈레타 예배당(⑤)은 핵심 명소로 우선 방문 권장.",
      "🎫 시비타 디 반뇨레쪼: 바뇨레쪼 주차 후 1965년 보행교(Ponte di Civita · 통행료 부과)를 걸어 진입합니다. 안개·이슬비 시 바닥이 미끄러우니 편한 운동화 착용.",
      "⛽ 로마 진입 팁: 시비타~로마 약 120km(1.5~2시간). A1 고속도로 진입 전 주유를 마치고 해 질 녘 이전 로마 방향으로 이동하는 것을 권장합니다."
    ],
    transport: "🚗 렌터카 (시에나 → SS2·SP146 발도르차 → 바뇨레쪼 → 오르비에토 → A1 고속도로 → 로마) · 🏨 로마 2박 숙소"
  }
];

// ─────────────────────────────────────────────
// 🗺️ 동선 데이터 (ROUTES)
// ─────────────────────────────────────────────
const ROUTES = {
  "DAY 1": {
    title: "🇮🇹 밀라노 1일차 완전 정복 (위→아래 종단 코스)",
    subtitle: "중앙역·포르타 누오바(신도심) → 가리발디 → 스포르체스코 성 → 최후의 만찬 → 두오모 → 4대 명품거리 · 야경",
    image: "images/milano_day1.jpg",
    sections: [
      {
        icon: "🌅",
        title: "오전: 신도심(포르타 누오바) & 가리발디 산책",
        time: "09:00~13:30",
        places: [
          "밀라노 중앙역",
          "메르카토 센트럴 밀라노",
          "롬바르디 빌딩 전망대",
          "보스코 베르티칼레",
          "가에 아울렌티 광장",
          "코르소 코모 거리",
          "가리발디 문",
          "잇탈리 밀라노",
          "코르소 가리발디 거리",
          "파니니 데 산티스"
        ],
        highlights: ["롬바르디 빌딩 전망대", "가에 아울렌티 광장", "파니니 데 산티스"]
      },
      {
        icon: "☀️",
        title: "오후: 성 · 최후의 만찬 · 두오모 핵심",
        time: "13:30~17:40",
        places: [
          "스포르체스코 성",
          "샘피오네 공원",
          "브랑카 타워",
          "산타 마리아 델레 그라치에 교회",
          "토리노 거리",
          "스타벅스 리저브 로스터리 밀라노",
          "밀라노 대성당",
          "비토리오 에마누엘레 2세 갤러리아",
          "스칼라좌 & 라 스칼라 광장"
        ],
        highlights: ["스포르체스코 성", "산타 마리아 델레 그라치에 교회", "밀라노 대성당"]
      },
      {
        icon: "🌇",
        title: "저녁: 4대 명품 거리 & 야경 (택 1)",
        time: "17:40~20:00+",
        places: [
          "몬테 나폴레오네 거리",
          "만조니 거리",
          "델라 스피카 거리",
          "산탄드레아 거리",
          "두오모 광장 야경",
          "나빌리오 운하"
        ],
        highlights: ["몬테 나폴레오네 거리", "두오모 광장 야경", "나빌리오 운하"]
      }
    ],
    tips: [
      "💡 일요일 한정: 롬바르디 빌딩 39층 무료 전망대(10:00~18:00) 오전 필수 방문",
      "🥪 점심 팁: 파니니 데 산티스 포장 후 스포르체스코 성 정원/샘피오네 공원 피크닉 추천",
      "🎟️ 예약 필수: 〈최후의 만찬〉 공홈 사전예약 & 두오모 테라스 엘리베이터 패스트트랙",
      "🌃 저녁 택1: [선택1] 두오모 광장 야경(안정적 복귀) vs [선택2] 나빌리오 운하 아페리티보(밤늦은 이동 시 택시/우버 권장)"
    ]
  },
  "DAY 2": {
    title: "🏔️ 돌로미티 ① — 밀라노 → 벨슈노펜 → 카레짜 → 포르도이 → 셀라 → 가르데나 → 산타 크리스티나 → 산타 막달레나",
    subtitle: "되돌아감 없는 8자 서부 진입 동선 (렌터카 북상 + 고산 패스·케이블카 + 푸네스 계곡 일몰)",
    image: "images/dolomiti_day2.jpg",
    sections: [
      {
        icon: "🚗",
        title: "밀라노 출발 → 벨슈노펜 곤돌라 · 프롬머 알름 점심 → 카레짜 호수",
        time: "08:30~13:50",
        places: ["밀라노 중앙역", "노바 레반테 곤돌라", "프롬머 알름 (전망 & 점심)", "카레짜 호수", "티레스 케이블카"],
        highlights: ["노바 레반테 곤돌라", "프롬머 알름 (전망 & 점심)", "카레짜 호수"]
      },
      {
        icon: "🚠",
        title: "고산 패스 & 케이블카 전망 → 숙소 체크인",
        time: "15:00~18:30",
        places: ["파소 포르도이 · 사스 포르도이 케이블카", "파소 셀라 · 사쏘룽고 곤돌라", "파소 가르데나", "산타 크리스티나"],
        highlights: ["파소 포르도이 · 사스 포르도이 케이블카", "파소 가르데나", "산타 크리스티나"]
      },
      {
        icon: "🌅",
        title: "체크인 후: 산타 막달레나 (푸네스 계곡) 일몰 감상 & 복귀",
        time: "19:30~21:15",
        places: ["산타 크리스티나", "산타 막달레나 (Santa Maddalena)", "산타 크리스티나 저녁식사"],
        highlights: ["산타 막달레나 (Santa Maddalena)"]
      }
    ],
    tips: [
      "벨슈노펜 매표소에서 슈퍼썸머패스 1일권(€67) 구입 → 노바 레반테 곤돌라로 프롬머 알름에 올라 점심까지 해결",
      "벨슈노펜 케이블카 주차장·카레짜 호수 주차장(Parking Lake Carezza)은 예약 불필요, 현장 유료 결제",
      "티레스 케이블카는 일정 여유와 개장 상황에 따른 옵션입니다",
      "사스 포르도이와 사쏘룽고(5/30 개장 기준)는 17:00 마감 시간 때문에 택일 권장",
      "체크인 후 산타 막달레나(Magdalenaweg, 17, 39040 Funes BZ)는 차로 약 35~40분 거리. 5월 말 일몰(20:50 전후)에 맞춰 지정 주차장 이용 후 도보 감상"
    ]
  },
  "DAY 3": {
    title: "🏔️ 돌로미티 ② — 알페 디 시우시 → 세체다 → 브라이에스 호수",
    subtitle: "오전 고원 & 칼날 능선 정복 후 오후 청록빛 브라이에스 호수로 이동",
    image: "images/dolomiti_day3.jpg",
    sections: [
      {
        icon: "🌿",
        title: "오전: 알페 디 시우시 고원 리프트 연계",
        time: "08:30~11:00",
        places: ["알페 디 시우시 (오르티세이 승강장)", "불라치아 텔레믹스 (F2b)", "파노라마 체어리프트 (F2a)", "마린첸 곤돌라", "레시에사 푸니쿨라"],
        highlights: ["알페 디 시우시 (오르티세이 승강장)", "불라치아 텔레믹스 (F2b)"]
      },
      {
        icon: "⛰️",
        title: "한낮: 세체다 칼날 능선 (콜라이저→페르메다 / 대체 케이블카)",
        time: "11:00~14:30",
        places: ["콜라이저 승강장", "세체다", "세체다 상부 산장 & 간식"],
        highlights: ["콜라이저 승강장", "세체다"]
      },
      {
        icon: "💧",
        title: "오후: 브라이에스 호수 & 산타 크리스티나 복귀",
        time: "14:30~18:00",
        places: ["브라이에스 호수", "산타 크리스티나", "산타 크리스티나 저녁식사"],
        highlights: ["브라이에스 호수"]
      }
    ],
    tips: [
      "세체다 구간(오르티세이–푸르네스–세체다, 페르메다)은 슈퍼썸머패스 사용 불가 — 별도 티켓 필요",
      "콜라이저 하산 막차(17:00 전후)와 브라이에스 호수 이동 시간(약 1시간 30~40분) 엄수",
      "5월 말 브라이에스 호수(P3)는 성수기(7~9월) 통제 기간 외로 현장 주차 위주(2027 규정 재확인)"
    ]
  },
  "DAY 4": {
    title: "🏔️ 돌로미티 ③ → 🎭 베네치아 — 오르티세이 → 트레치메 → 미주리나 → 메스트레",
    subtitle: "동부 핵심 트레킹 후 코르티나·A27 고속도로를 따라 베네치아로 남하",
    image: ["images/dolomiti_day4.jpg", "images/venice_day4-5.jpg"],
    sections: [
      {
        icon: "🥐",
        title: "오전: 오르티세이 출발 & 북·동부 리프트 옵션",
        time: "08:00~11:30",
        places: ["오르티세이 중심가", "오르티세이 마을 마트 장보기", "레시에사 푸니쿨라", "플로제 곤돌라", "크론플라츠", "몬테 엘모 · 크로다 로사"],
        highlights: ["오르티세이 중심가", "크론플라츠"]
      },
      {
        icon: "🥾",
        title: "한낮: 트레치메 트레킹 & 미주리나 호수",
        time: "11:30~17:00",
        places: ["트레치메 디 라바레도 (아우론조 산장)", "미주리나 호수", "Pizzeria Edelweiss (미주리나 호수)"],
        highlights: ["트레치메 디 라바레도 (아우론조 산장)", "미주리나 호수"]
      },
      {
        icon: "🚗",
        title: "저녁: 코르티나 경유 → 베네치아 도착 & 대운하 야경",
        time: "17:00~22:00",
        places: [
          "코르티나 담페초",
          "베네치아 메스트레역",
          "베네치아 산타루치아역",
          "코스티투치오네 다리 & 스칼치 다리",
          "산마르코 광장 (베네치아)",
          "산마르코 광장 인근 해산물 저녁",
          "리알토 다리"
        ],
        highlights: ["베네치아 산타루치아역", "산마르코 광장 (베네치아)", "리알토 다리"]
      }
    ],
    tips: [
      "🚨 아우론조 산장 주차장 온라인 사전예약(차량번호 등록) 필수!",
      "트렁크 커버가 닫히는 차량으로 캐리어 도난 예방 & 귀중품 상시 휴대",
      "저녁 8시경 베네치아 도착 후 Ferrovia에서 1·2번 바포레토로 대운하 야경 투어 겸 산마르코 이동"
    ]
  },
  "DAY 5": {
    title: "🛶 베네치아 오전 압축 투어 → 🏰 산지미냐노 → 시에나 1박",
    subtitle: "산타루치아역 → 리알토 → 보볼로 → 산마르코 → 살루테 · 아카데미아 → 렌터카 남하 → 산지미냐노 → 시에나 야경",
    image: ["images/venice_day4-5.jpg", "images/tuscany_day5-6.jpg"],
    sections: [
      {
        icon: "🌅",
        title: "이른 오전: 대운하 포토스팟 & 리알토 마켓",
        time: "08:30~09:40",
        places: ["베네치아 산타루치아역", "산 시메오네 피콜로 성당", "카 페사로 (외관)", "리알토 마켓", "리알토 다리"],
        highlights: ["산 시메오네 피콜로 성당", "리알토 마켓", "리알토 다리"]
      },
      {
        icon: "🎟️",
        title: "핵심 유적: 나선형 계단 & 산마르코 집중 관람",
        time: "09:40~11:30",
        places: ["콘타리니 델 보볼로 궁전", "산마르코 광장 (베네치아)", "산마르코 종탑", "산마르코 대성당", "산마르코 시계탑", "두칼레 궁전 (외관) & 탄식의 다리"],
        highlights: ["콘타리니 델 보볼로 궁전", "산마르코 종탑", "산마르코 대성당"]
      },
      {
        icon: "🚤",
        title: "대운하 건너편: 살루테 성당 · 아카데미아 & 역 복귀",
        time: "11:30~12:55",
        places: ["산타 마리아 델라 살루테 성당", "아카데미아 다리", "아카데미아 인근 점심", "아카데미아 선착장", "베네치아 산타루치아역"],
        highlights: ["산타 마리아 델라 살루테 성당", "아카데미아 다리"]
      },
      {
        icon: "🚗",
        title: "렌터카 남하: 메스트레 → 산지미냐노",
        time: "13:00~16:55",
        places: ["베네치아 메스트레 렌터카 픽업", "고속도로 휴게소 점심", "P2 주차장 (Parcheggio 2 Montemaggio)"],
        highlights: ["P2 주차장 (Parcheggio 2 Montemaggio)"]
      },
      {
        icon: "🏰",
        title: "산지미냐노: 17:30 마감 장소부터 → 두오모 → 해 질 녘 전망",
        time: "16:10~19:15",
        places: ["산조반니문 (Porta San Giovanni)", "치스테르나 광장 (산지미냐노)", "돈돌리 젤라토 (Gelateria Dondoli)", "SanGimignano1300 (미니어처)", "산지미냐노 두오모 성당", "로카 요새 (Rocca di Montestaffoli)", "산지미냐노 파노라마 뷰포인트", "Coop 슈퍼 (산지미냐노)"],
        highlights: ["돈돌리 젤라토 (Gelateria Dondoli)", "산지미냐노 두오모 성당", "로카 요새 (Rocca di Montestaffoli)"]
      },
      {
        icon: "🌙",
        title: "시에나 도착: 체크인 & 캄포 광장 야경",
        time: "20:10~",
        places: ["아파트호텔 앙헬 (ApartHotel Anghel)", "Parking Santa Caterina (시에나)", "캄포 광장 (Piazza del Campo)", "시에나 야경 저녁식사 (캄포 광장 주변)"],
        highlights: ["캄포 광장 (Piazza del Campo)"]
      }
    ],
    tips: [
      "🎟️ 사전예약 필수 3곳: 산마르코 대성당 · 산마르코 종탑 · 콘타리니 델 보볼로 궁전",
      "두칼레 궁전은 외관만 관람하고, 아르세날레·구겐하임·아카데미아 미술관 내부 등은 생략해야 12시 점심 · 12:40 복귀 일정에 맞출 수 있음",
      "ACTV 24시간권으로 전날 밤 + 다음 날 낮 바포레토(1번·2번) 무제한 이용",
      "13:00 메스트레 출발 → 16:55 산지미냐노 도착 예정. 17:30 마감인 돈돌리 젤라또가 최우선, SanGimignano1300은 시간 부족 시 생략",
      "산지미냐노는 돈돌리·SanGimignano1300(17:30 마감)부터, 토레 그로사는 시간상 제외",
      "시에나 ZTL 주의: 내비 목적지는 Parcheggio Santa Caterina, 숙소 오갈 때도 구시가 안쪽 진입 금지"
    ]
  },
  "DAY 6": {
    title: "🏰 시에나 오전 핵심 투어 — 산 도메니코 → 대성당 구역 → 캄포 광장 → 만자의 탑",
    subtitle: "가장 높은 산 도메니코에서 시작해 캄포 광장으로 내려오는 내리막 동선 (08:00~14:00)",
    image: "images/tuscany_day5-6.jpg",
    sections: [
      {
        icon: "⛪",
        title: "주차 & 언덕 위 산 도메니코",
        time: "08:00~09:15",
        places: ["Parking Santa Caterina (시에나)", "산 도메니코 성당 (Basilica di San Domenico)"],
        highlights: ["산 도메니코 성당 (Basilica di San Domenico)"]
      },
      {
        icon: "🎫",
        title: "대성당 구역 (OPA SI PASS)",
        time: "09:15~11:45",
        places: ["시에나 대성당 (Duomo di Siena)", "피콜로미니 도서관 (Libreria Piccolomini)", "시에나 대성당 크립타 (Cripta del Duomo)", "두오모 오페라 박물관 · 파차토네 전망대"],
        highlights: ["시에나 대성당 (Duomo di Siena)", "두오모 오페라 박물관 · 파차토네 전망대"]
      },
      {
        icon: "🗼",
        title: "캄포 광장 · 만자의 탑 · 푸블리코 궁전 → 점심 & 출발",
        time: "11:45~14:00+",
        places: ["캄포 광장 (Piazza del Campo)", "푸블리코 궁전 & 만자의 탑 (Torre del Mangia)", "캄포 광장 주변 늦은 점심", "Parking Santa Caterina (시에나)"],
        highlights: ["캄포 광장 (Piazza del Campo)", "푸블리코 궁전 & 만자의 탑 (Torre del Mangia)"]
      }
    ],
    tips: [
      "OPA SI PASS 바우처는 Piazza del Duomo 7 매표소에서 실물 교환 후 대성당 입장",
      "캄포 광장 도착 즉시 만자의 탑 12:15 회차 확보 (회차별 인원 제한)",
      "시간이 남으면 성 요한 세례당(OPA SI PASS 포함)도 추가 방문",
      "대성당 지붕 투어 '천국의 문(Porta del Cielo)'은 통합권과 별도인 경우가 많음"
    ]
  },
  "DAY 6 오후": {
    title: "🌾 발도르차 드라이브 · 시비타 디 반뇨레쪼 → 로마 도착",
    subtitle: "시에나 출발 → 발도르차 8개 포토 스팟 → 천공의 성 시비타 디 반뇨레쪼 → 오르비에토 → 로마",
    image: "images/valdorcia_day6pm.jpg",
    sections: [
      {
        icon: "🌾",
        title: "구간 1: 발도르차 진입 & 글래디에이터 · 온천 마을",
        time: "순서 ①~④ (약 1시간 10~30분)",
        places: [
          "산퀴리코도르차 (San Quirico d'Orcia)",
          "글래디에이터 전망대 (View point Gladiator)",
          "막시무스의 집 (SS2 사이프러스 길)",
          "바뇨 비뇨니 (Bagno Vignoni)"
        ],
        highlights: ["막시무스의 집 (SS2 사이프러스 길)", "바뇨 비뇨니 (Bagno Vignoni)"]
      },
      {
        icon: "📸",
        title: "구간 2: 비탈레타 예배당 · SP146 뷰포인트 · 피엔차 · 몬티키엘로",
        time: "순서 ⑤~⑧ (약 1시간 20~50분)",
        places: [
          "비탈레타 예배당 (Chapel Vitaleta)",
          "발도르차 파노라마 뷰포인트 (SP146)",
          "피엔차 (Pienza) & 귀향길 스팟",
          "몬티키엘로 (Monticchiello)"
        ],
        highlights: ["비탈레타 예배당 (Chapel Vitaleta)", "피엔차 (Pienza) & 귀향길 스팟"]
      },
      {
        icon: "🏰",
        title: "구간 3: 천공의 성 시비타 디 반뇨레쪼 · 오르비에토 → 로마",
        time: "순서 ⑨~⑪ (약 3~4시간 · 이동 포함)",
        places: [
          "시비타 디 반뇨레쪼 (Civita di Bagnoregio)",
          "오르비에토 (Orvieto)",
          "로마 도착 (Le Piazze di Roma Sweet Apartment San Pietro)"
        ],
        highlights: ["시비타 디 반뇨레쪼 (Civita di Bagnoregio)"]
      }
    ],
    tips: [
      "🧳 트렁크·ZTL 주의: 로마 이동일 캐리어 보관을 위해 트렁크 커버를 닫고 귀중품은 휴대, 산퀴리코도르차·피엔차·몬티키엘로 ZTL 진입 금지",
      "⏱️ 우선순위 조절: 시간 부족 시 몬티키엘로(⑧) 생략 → 더 늦어지면 오르비에토(⑩) 생략 후 로마 직행 (바뇨 비뇨니·비탈레타 예배당 우선)",
      "🎬 막시무스의 집: SS2, 53023 Castiglione d'Orcia SI (Plus Code: 2JCP+PQ) — 사유지 진입 금지, 외부에서만 촬영",
      "⛽ 로마 진입 팁: 시비타 보행교(통행료) 관람 후 A1 고속도로 진입 전 주유 완료 → 로마 약 120km(1.5~2시간)"
    ]
  }
};

// ─────────────────────────────────────────────
// 🍽️ 랜드마크 ↔ 근처 맛집 매핑 (NEARBY_LANDMARKS)
// ─────────────────────────────────────────────
const NEARBY_LANDMARKS = {
  "메르카토 센트럴 밀라노": ["밀라노 중앙역", "롬바르디 빌딩 전망대"],
  "잇탈리 밀라노": ["가리발디 문", "코르소 코모 거리", "가에 아울렌티 광장"],
  "파니니 데 산티스": ["코르소 가리발디 거리", "스포르체스코 성", "샘피오네 공원", "브랑카 타워"],
  "스타벅스 리저브 로스터리 밀라노": ["토리노 거리", "산타 마리아 델레 그라치에 교회", "밀라노 대성당", "비토리오 에마누엘레 2세 갤러리아", "두오모 광장 야경"],
  "나빌리오 운하 아페리티보": ["나빌리오 운하"],
  "프롬머 알름 (전망 & 점심)": ["노바 레반테 곤돌라", "카레짜 호수", "티레스 케이블카"],
  "산타 크리스티나 저녁식사": ["산타 크리스티나", "산타 막달레나 (Santa Maddalena)", "파소 가르데나", "브라이에스 호수"],
  "세체다 상부 산장 & 간식": ["세체다", "콜라이저 승강장"],
  "오르티세이 마을 마트 장보기": ["오르티세이 중심가", "레시에사 푸니쿨라", "트레치메 디 라바레도 (아우론조 산장)"],
  "Pizzeria Edelweiss (미주리나 호수)": ["미주리나 호수", "트레치메 디 라바레도 (아우론조 산장)", "코르티나 담페초"],
  "산마르코 광장 인근 해산물 저녁": ["산마르코 광장 (베네치아)", "리알토 다리", "산마르코 대성당", "두칼레 궁전 (외관) & 탄식의 다리"],
  "아카데미아 인근 점심": ["아카데미아 다리", "산타 마리아 델라 살루테 성당", "아카데미아 선착장"],
  "돈돌리 젤라토 (Gelateria Dondoli)": ["치스테르나 광장 (산지미냐노)", "산조반니문 (Porta San Giovanni)", "SanGimignano1300 (미니어처)", "산지미냐노 두오모 성당", "토레 그로사 (Torre Grossa)"],
  "Coop 슈퍼 (산지미냐노)": ["P2 주차장 (Parcheggio 2 Montemaggio)", "산지미냐노 파노라마 뷰포인트", "로카 요새 (Rocca di Montestaffoli)"],
  "고속도로 휴게소 점심": ["베네치아 메스트레 렌터카 픽업", "P2 주차장 (Parcheggio 2 Montemaggio)"],
  "시에나 야경 저녁식사 (캄포 광장 주변)": ["캄포 광장 (Piazza del Campo)", "Parking Santa Caterina (시에나)", "아파트호텔 앙헬 (ApartHotel Anghel)"],
  "캄포 광장 주변 늦은 점심": ["캄포 광장 (Piazza del Campo)", "푸블리코 궁전 & 만자의 탑 (Torre del Mangia)", "Parking Santa Caterina (시에나)"]
};

// ─────────────────────────────────────────────
// 🏛️ 관광지 요약 상세 정보 (LANDMARK_DETAILS)
// ─────────────────────────────────────────────
const LANDMARK_DETAILS = {
  "밀라노 대성당": {
    icon: "⛪",
    subtitle: "135개 첨탑의 세계 최대 고딕 대성당",
    history: "1386년 착공해 약 500년에 걸쳐 완성된 세계 최대 규모의 고딕 양식 대성당입니다. 135개의 첨탑과 수천 개의 조각상, 황금빛 마돈니나 상이 장관을 이룹니다.",
    photoSpots: ["광장 정면 파사드 전체 샷", "두오모 테라스(루프탑) 첨탑 뷰", "조명 켜진 야경"],
    duration: "1시간~1시간 30분",
    tips: "테라스 엘리베이터 통합권 사전 예매 추천. 옆 리나센테 백화점 루프탑에서도 두오모 뷰 감상 가능.",
    nearbyNote: "스타벅스 리저브 로스터리 도보 이동"
  },
  "산타 마리아 델레 그라치에 교회": {
    icon: "🎨",
    subtitle: "다빈치 〈최후의 만찬〉 벽화가 보존된 명소",
    history: "레오나르도 다빈치의 걸작 〈최후의 만찬(Cenacolo Vinciano)〉이 보존된 교회 및 수도원 식당입니다. 벽화 보존을 위해 15분 단위로 엄격히 인원을 제한합니다.",
    photoSpots: ["붉은 벽돌 르네상스 외관", "교회 앞 광장"],
    duration: "30분 (관람 15분)",
    tips: "공식 홈페이지 사전 예약(보통 3개월 전 분기 오픈) 필수! 실패 시 공인 가이드 투어 또는 외관만 감상 후 이동.",
    nearbyNote: "토리노 거리·스타벅스 리저브 방면 이동"
  },
  "트레치메 디 라바레도 (아우론조 산장)": {
    icon: "🏔️",
    subtitle: "돌로미티의 상징 세 봉우리 · 아우론조→라바레도 고개 트레킹",
    history: "돌로미티를 대표하는 세 개의 거대한 암봉입니다. 아우론조 산장에서 출발해 라바레도 산장을 지나 라바레도 고개 뷰포인트까지 왕복하는 코스가 가장 효율적입니다.",
    photoSpots: ["라바레도 고개 뷰포인트에서 바라본 세 봉우리", "아우론조 산장 출발 능선길"],
    duration: "왕복 2시간 30분~3시간",
    tips: "아우론조 산장 주차장 온라인 사전 예매(차량 번호판 등록) 없으면 진입 불가! 5월 말 잔설로 도로 개통 지연 여부 출발 직전까지 재확인.",
    nearbyNote: "하산 후 15~20분 거리 미주리나 호수 식사"
  },
  "산마르코 대성당": {
    icon: "⛪",
    subtitle: "황금 모자이크로 빛나는 베네치아의 심장",
    history: "산마르코 광장을 상징하는 비잔틴 양식 대성당으로, 화려한 황금 모자이크와 정교한 돔이 압도적입니다.",
    photoSpots: ["산마르코 광장에서 대성당 정면과 종탑 함께 담기", "밤 조명 아래 대성당 아치 외관"],
    duration: "30~40분",
    tips: "오전 압축 동선에서는 대기 없이 입장하기 위해 온라인 시간 지정 사전 예약이 필수입니다.",
    nearbyNote: "광장 인근 골목 해산물 파스타/리조또 맛집"
  },
  "콘타리니 델 보볼로 궁전": {
    icon: "🌀",
    subtitle: "고딕-르네상스 나선형 계단에서 보는 붉은 지붕 전망",
    history: "리알토 다리에서 산마르코 광장으로 내려가는 골목 안에 숨어 있는 보물 같은 궁전입니다. 우아한 나선형 계단(Scala Contarini del Bovolo) 위 테라스에서 베네치아의 붉은 지붕과 종탑을 조망할 수 있습니다.",
    photoSpots: ["외부 나선형 아치 계단 전체 샷", "계단 꼭대기에서 바라본 산마르코 종탑과 지붕들"],
    duration: "25~30분",
    tips: "입장 인원 제한이 있어 시간대별 사전 예매를 꼭 해두세요.",
    nearbyNote: "리알토 다리 ~ 산마르코 사이 골목 카페"
  },
  "산지미냐노 두오모 성당": {
    icon: "🎨",
    subtitle: "글을 모르는 중세인을 위한 성경책 · 시에나 화파 프레스코의 정수",
    history: "10세기경 처음 지어져 1148년 교황 에우제니오 3세가 축성한 콜레지아타 성당입니다. 외관은 소박한 로마네스크 양식이지만 내부 사방 벽이 바르톨로 디 프레디(구약, 1367), 리포 메미 공방(신약), 베노초 고촐리(성 세바스티아노, 1465), 도메니코 기를란다요(산타 피나 예배당, 1475)의 걸작으로 가득합니다.",
    photoSpots: ["소박한 로마네스크 정면 계단과 두오모 광장", "성당 밖으로 나와 토레 그로사 올려다보기"],
    duration: "약 1시간",
    tips: "입장료 €5(티켓 오피스 현장 구입). 일요일은 12:30 개관, 11~3월은 17:00 마감. 왼쪽 구약·오른쪽 신약은 상단 루네트→중간→아래 지그재그 순서로 읽으세요!",
    nearbyNote: "치스테르나 광장 돈돌리 젤라토 도보 1분"
  },
  "시에나 대성당 (Duomo di Siena)": {
    icon: "⛪",
    subtitle: "56개 바닥 대리석 패널 · 피사노·미켈란젤로·베르니니·도나텔로의 보고",
    history: "흑백 줄무늬 대리석 기둥으로 유명한 시에나 대성당은 약 500년에 걸쳐 완성된 56개 바닥 모자이크(헤르메스 트리스메기스토스, 시빌라 10인, 핀투리키오의 지혜의 산 등), 니콜라 피사노의 설교단, 미켈란젤로의 피콜로미니 제단 조각, 베르니니의 보티의 성모 예배당, 도나텔로의 청동 세례 요한이 한데 모여 있습니다.",
    photoSpots: ["흑백 줄무늬 대리석 본당과 돔 천장", "파차토네 전망대에서 내려다본 캄포 광장·시에나 전경"],
    duration: "본당 1시간 30분~2시간 + 주변 시설",
    tips: "Parking Santa Caterina 주차 후 엘리베이터·에스컬레이터(Via Fontebranda 95) 이용(ZTL 주의). OPA SI PASS(€14) 추천, 바닥 모자이크 전체 공개(6~7월 일부, 8월 중순~10월) 외 기간은 2/3 이상 덮여 있습니다.",
    nearbyNote: "본당 내 피콜로미니 도서관, 외부 오페라 박물관·파차토네·세례당 연계"
  }
};
