// ── DAY 1 현장 관람 순서 ──
// 장소명은 italy_data.js / audio_guides.js의 기존 키를 그대로 사용합니다.
const FIELD_SEQUENCES = {
  "밀라노 중앙역": [
    { title: "두카 다오스타 광장", instruction: "역 정면 전체와 좌우로 펼쳐진 건물 규모를 관찰합니다.", audioPara: 1 },
    { title: "중앙 출입구와 외벽 조각", instruction: "아치, 날개 달린 말과 독수리, 사자 머리 등 장식을 확인합니다.", audioPara: 14 },
    { title: "역 내부 중앙 홀", instruction: "대형 공간의 높이와 계단, 대리석처럼 보이는 장식 표면을 관찰합니다.", audioPara: 18 },
    { title: "내부 대합 공간", instruction: "천장 장식과 긴 시야 축, 기념비적인 내부 구성을 확인합니다.", audioPara: 20 },
    { title: "열차 승강장 방향", instruction: "철골과 유리로 이루어진 대형 열차 지붕 구조를 관찰합니다.", audioPara: 23 },
    { title: "쇼아 기념관", instruction: "별도 방문을 계획했다면 일반 승강장과 구분되는 옛 우편·화물 적재 공간의 역사를 확인합니다.", audioPara: 28 }
  ],
  "롬바르디 빌딩 전망대": [
    { title: "건물 전체 실루엣", instruction: "서로 다른 높이의 건물들이 부드러운 곡선으로 이어지는 전체 형태와 161미터 중심 타워를 먼저 조망합니다.", audioPara: 1 },
    { title: "유리 외관과 곡선 파사드", instruction: "건물 가까이에서 유리 외벽의 곡선, 하늘과 주변 풍경의 반사, 롬바르디아의 자연을 연상시키는 형태를 관찰합니다.", audioPara: 10 },
    { title: "하부 보행 공간", instruction: "건물 아래 보행 공간을 따라 걸으며 곡선형 파사드가 만드는 빛과 그림자를 체감합니다.", audioPara: 11 },
    { title: "중앙 광장과 아트리움", instruction: "건물 사이의 개방적인 중앙 광장과 아트리움의 높이감, 시민에게 열린 공간 구성을 확인합니다.", audioPara: 12 },
    { title: "피렐리 타워 비교", instruction: "인근 피렐리 타워의 날렵한 수직형 실루엣과 팔라초 롬바르디아의 곡선·개방형 건축을 비교합니다.", audioPara: 14 },
    { title: "벨베데레 전망 공간", instruction: "특별 개방 일정과 입장 가능 여부를 확인한 뒤, 39층에서 두오모 첨탑과 포르타 누오바 고층 건물의 풍경을 감상합니다.", audioPara: 17 }
  ],
  "보스코 베르티칼레": [
    { title: "두 타워의 원경", instruction: "높이가 다른 두 건물의 전체 실루엣을 관찰합니다.", audioPara: 0 },
    { title: "건물 가까이 접근", instruction: "층별로 돌출된 발코니와 식재 구조를 확인합니다.", audioPara: 1 },
    { title: "발코니 식물 관찰", instruction: "나무의 크기와 가지가 건물 외벽 바깥으로 뻗는 모습을 비교합니다.", audioPara: 2 },
    { title: "두 타워 사이와 주변 보행로", instruction: "건축물의 수직선과 식물의 불규칙한 형태를 비교합니다.", audioPara: 3 },
    { title: "거리에서 원경 재확인", instruction: "계절에 따라 달라지는 녹지 밀도와 건물의 인상을 감상합니다.", audioPara: 4 }
  ],
  "가에 아울렌티 광장": [
    { title: "광장 진입부", instruction: "원형 광장 중앙에 서서 주변 건물과 광장 전체를 천천히 둘러봅니다.", audioPara: 1 },
    { title: "광장 중앙 수경 시설", instruction: "광장 중앙의 원형 수경 시설과 얕은 수로를 살펴봅니다.", audioPara: 11 },
    { title: "원형 광장 가장자리", instruction: "물의 움직임과 빛의 반사, 주변 고층 건물과 하늘이 수면에 비치는 모습을 관찰합니다.", audioPara: 12 },
    { title: "유니크레디트 타워", instruction: "광장을 둘러싼 건물 중 가장 높은 유니크레디트 타워와 첨탑을 확인합니다.", audioPara: 13 },
    { title: "공공미술 작품 에그", instruction: "유니크레디트 타워 아래쪽 광장 바닥에 설치된 금속관 형태의 공공예술 작품을 관찰합니다.", audioPara: 17 },
    { title: "비블리오테카 델리 알베리 공원 방향", instruction: "광장의 수직적인 마천루와 공원의 수평적인 녹지가 연결되는 도시 풍경을 확인합니다.", audioPara: 20 }
  ],
  "코르소 코모 거리": [
    { title: "코르소 코모 거리 입구", instruction: "오래된 주거 건물과 작은 상점, 갤러리, 카페가 어우러진 거리의 분위기를 관찰합니다.", audioPara: 1 },
    { title: "전통 공동주택 외관", instruction: "카사 디 링기에라의 외부 복도와 난간, 공동 중정 구조를 확인합니다.", audioPara: 3 },
    { title: "10 코르소 코모 입구", instruction: "거리의 소박한 입구와 자동차 정비소였던 공간이 문화·상업 공간으로 바뀐 흔적을 확인합니다.", audioPara: 15 },
    { title: "내부 중정", instruction: "안쪽으로 들어서며 담쟁이덩굴과 나무, 화분이 어우러진 정원 같은 중정을 감상합니다.", audioPara: 16 },
    { title: "갤러리와 전시 공간", instruction: "10 코르소 코모 내부의 갤러리와 전시 공간을 관람하며 패션·사진·예술이 결합된 구성을 살펴봅니다.", audioPara: 18 },
    { title: "서점과 디자인 숍", instruction: "서점과 디자인 숍을 둘러보며 상품뿐 아니라 책, 가구, 조명, 공간 배치가 연결된 디자인 경험을 살펴봅니다.", audioPara: 19 },
    { title: "정원 카페", instruction: "정원 카페에서 문화와 쇼핑, 휴식이 어우러진 10 코르소 코모의 중정 분위기를 마무리하며 감상합니다.", audioPara: 11 }
  ],
  "가리발디 문": [
    { title: "개선문 정면", instruction: "고대 로마 개선문을 연상시키는 신고전주의 비례와 중앙의 큰 아치, 양옆의 작은 통로를 비교해 관찰합니다.", audioPara: 10 },
    { title: "상부 조각상", instruction: "개선문 상부의 네 강 조각상과 포강, 티치노강, 아다강, 올로나강을 상징하는 의미를 확인합니다.", audioPara: 12 },
    { title: "측면 명문과 장식", instruction: "개선문 양쪽의 바레세와 산 페르모 명문을 찾아 가리발디의 전투와 이탈리아 통일 운동의 흔적을 확인합니다.", audioPara: 15 },
    { title: "중앙 통로와 양쪽 세관 건물", instruction: "중앙 통로 양옆에 대칭으로 배치된 옛 세관 시설과 물자·사람을 관리하던 기능을 살펴봅니다.", audioPara: 17 },
    { title: "주변 도로와 도시 풍경", instruction: "개선문과 세관 건물이 연결되는 구조를 살펴본 뒤, 현대의 분주한 교통 풍경과 고전 건축이 겹쳐지는 장면을 감상합니다.", audioPara: 20 }
  ],
  "코르소 가리발디 거리": [
    { title: "코르소 가리발디 거리", instruction: "오래된 건물과 상점, 주거 공간을 천천히 살펴보며 밀라노 서민의 일상과 전통 연립주택의 분위기를 관찰합니다.", audioPara: 1 },
    { title: "성당 정면 전체", instruction: "산타 마리아 인코로나타 성당 정면에서 일반적인 성당과 다른 외관과 두 개의 정면 구조를 확인합니다.", audioPara: 4 },
    { title: "좌우 파사드 비교", instruction: "좌우에 나란히 배치된 두 파사드의 출입구, 창문, 지붕선과 장식 구성을 비교합니다.", audioPara: 15 },
    { title: "내부 진입", instruction: "성당 내부에 들어갈 수 있다면 두 개의 신랑이 나란히 이어지는 공간 구조를 살펴봅니다.", audioPara: 18 },
    { title: "내부 기둥과 아치", instruction: "두 교회가 결합된 내부에서 공간의 비례와 기둥, 아치의 연결 방식을 비교합니다.", audioPara: 19 },
    { title: "예배당과 프레스코화", instruction: "내부 예배당과 프레스코화에 남은 귀족 가문의 종교적 후원과 예술적 흔적을 감상합니다.", audioPara: 20 }
  ],
  "스포르체스코 성": [
    { title: "성 정면과 필라레테 탑", instruction: "성 전체의 규모와 중앙 출입구, 붉은 벽돌 외관을 관찰하고 도시 방향 정면의 필라레테 탑을 확인합니다.", audioPara: 7 },
    { title: "성문과 외부 방어 구조", instruction: "네 모서리의 둥근 탑과 성벽의 두께를 살펴보며 군사 요새였던 성의 방어적 특징을 확인합니다.", audioPara: 16 },
    { title: "무기 중정", instruction: "무기 중정에서 군사 요새로 사용되던 성의 구조와 공간적 성격을 이해합니다.", audioPara: 10 },
    { title: "로케타 중정", instruction: "로케타 중정에서 방어와 피난 기능을 연상시키는 내부 공간을 관찰합니다.", audioPara: 10 },
    { title: "두칼레 중정", instruction: "두칼레 중정에서 상대적으로 우아한 스포르차 가문의 궁정 건축과 장식적 공간을 감상합니다.", audioPara: 10 },
    { title: "코끼리 주랑", instruction: "코끼리 주랑에서 요새가 화려한 궁정으로 변화한 시대의 궁정 장식과 회화의 흔적을 확인합니다.", audioPara: 11 },
    { title: "성 내부 박물관", instruction: "성 내부 박물관의 전시실을 관람하며 르네상스 예술과 성에 남은 역사적 유물을 살펴봅니다.", audioPara: 13 },
    { title: "미켈란젤로의 론다니니 피에타", instruction: "미켈란젤로의 마지막 조각 작품을 감상하며 거칠고 미완성처럼 보이는 표현 방식에 담긴 의미를 생각해 봅니다.", audioPara: 14 }
  ]
};
