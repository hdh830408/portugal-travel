# 🎧 밀라노 DAY 1 체크리스트 오디오 가이드 구현 계획서

작성일: 2026-12-15  
대상 앱: `italy/` (`italy/index.html`, `italy/js/ui-components.js`, `italy/js/app.js`, `italy/css/styles.css`, `sw.js`)

---

## 1. 목표 및 핵심 UX 흐름

체크리스트 탭(`#page-checklist`)의 각 관광지를 클릭하면 **아코디언 형태로 상세 해설 본문이 펼쳐지고**, 펼쳐짐과 동시에 **해당 내용을 오디오로 읽어주는 기능**을 구현합니다.

### 사용자 인터랙션 흐름
1. 사용자가 **📋 체크리스트** 탭으로 이동합니다.
2. 각 관광지 항목은 3개의 독립된 터치 영역으로 분리됩니다.
   - **왼쪽 체크박스 (`[ ]`)**: 기존 방문 완료 체크(`UI.toggleChecklist`)만 수행 (오디오/펼침과 독립)
   - **중앙 관광지 이름 영역**: 클릭 시 아래로 해설 패널을 펼침/접음 (`🎧` 오디오 가이드 보유 배지 표시)
   - **오른쪽 `📍 지도` 버튼**: 기존 구글 지도 이동 (`event.stopPropagation()`)
3. **관광지 클릭 → 패널 펼침 시**:
   - 이전에 펼쳐져 재생 중이던 다른 관광지 패널과 오디오는 자동으로 접히고 정지됩니다(단일 포커스 아코디언).
   - 패널 상단에 **오디오 컨트롤 바**(▶/⏸ 일시정지·재개, ⏹ 정지, `0.9x / 1.0x / 1.2x / 1.5x` 배속, 진행 문단 표시 `3 / 18`)가 나타납니다.
   - 펼쳐지는 클릭 이벤트 안에서 즉시 오디오 재생을 시작합니다(모바일 브라우저의 사용자 제스처 기반 자동재생 정책 준수).
   - 현재 낭독 중인 문단이 하이라이트되며, 원하는 문단을 직접 탭하면 해당 문단부터 이어서 재생됩니다.
4. **방문 체크 시 재생 유지**:
   - 현재 `UI.toggleChecklist()`는 체크 후 `renderChecklist()`로 전체 DOM을 다시 그립니다. 오디오가 재생 중인 상태에서 체크박스를 눌러도 패널이 닫히거나 오디오가 끊기지 않도록 **해당 카드의 체크 스타일만 부분 업데이트**하거나 열림 상태를 복원하도록 개선합니다.

---

## 2. 첨부 원고 ↔ 기존 관광지 데이터 매칭

첨부된 `밀라노 DAY 1 오디오 가이드` 7개 챕터를 `italy/italy_data.js`의 `PLACES`(`days: ["DAY 1"]` 중 `LANDMARK_TYPES`) 항목과 1:1 매칭합니다.

| 원고 번호 & 제목 | `italy_data.js` (`PLACES.name`) | 타입 (`type`) | 비고 |
| :--- | :--- | :--- | :--- |
| 1. 밀라노 중앙역 | `밀라노 중앙역` | `transport` | 쇼아 기념관 내용 포함 |
| 2. 팔라초 롬바르디아 | `롬바르디 빌딩 전망대` | `viewpoint` | 피렐리 타워 비교·39층 벨베데레 포함 |
| 3. 보스코 베르티칼레 | `보스코 베르티칼레` | `landmark` | 플라잉 가드너·식생 수치 포함 |
| 4. 가에 아울렌티 광장 | `가에 아울렌티 광장` | `square` | 유니크레디트 타워·알베르토 가루티 에그 포함 |
| 5. 코르소 코모 | `코르소 코모 거리` | `square` | 카사 디 링기에라·10 코르소 코모 포함 |
| 6. 포르타 가리발디 | `가리발디 문` | `landmark` | 4대 강 조각상·세관 건물 포함 |
| 7. 코르소 가리발디와 산타 마리아 인코로나타 | `코르소 가리발디 거리` | `square` | 체크리스트 표시 부제에 `(산타 마리아 인코로나타)` 병기 권장 |

> **참고**: `PLACES.name` 자체는 기존 저장 데이터(`it_visited_places`, `PLACE_COORDS`, `PLACE_GUIDES`)와의 호환성을 위해 그대로 유지하고, 오디오 가이드 표시용 제목(`displayTitle`)만 별도 필드로 관리합니다. DAY 1의 나머지 관광지(스포르체스코 성, 밀라노 대성당 등)는 추후 동일 데이터 구조에 원고만 추가하면 자동 연동됩니다.

---

## 3. 오디오 구현 방식 비교 및 권장안

정적 웹/GitHub Pages + 모바일 PWA 환경에 맞춰 2가지 구현 방식과 하이브리드 구조를 비교했습니다.

### 방안 A. 브라우저 내장 TTS (`window.speechSynthesis`, Web Speech API) — **1단계 권장**
- **동작**: 저장된 한국어 문단 배열을 브라우저 음성 합성 API(`lang = 'ko-KR'`)로 문단 단위 순차 낭독
- **장점**:
  - 별도 MP3 파일 제작·호스팅·용량 부담 없음 (즉시 적용 가능)
  - 문단 단위 큐잉이므로 **현재 읽는 문단 하이라이트**, **특정 문단 탭 점프**, **배속 조절** 구현이 정교함
- **주의 및 보완 설계**:
  - Chrome/Android에서 긴 텍스트를 한 번에 넣으면 약 15초 후 끊기는 이슈가 있으므로 **문장/문단 단위로 분할하여 `onend` 체인으로 순차 재생** 필수
  - 모바일 기기/OS 및 일부 인앱 브라우저(카카오톡 등)마다 한국어 음색 차이가 있거나 TTS 미지원 시를 대비해 폴백 안내 토스트 제공

### 방안 B. 사전 녹음 MP3 파일 (`<audio>` 태그)
- **동작**: CLOVA Voice / ElevenLabs / Google Cloud TTS 등으로 생성한 MP3(예: `italy/audio/milano_01.mp3`) 재생
- **장점**: 기기와 무관하게 일관된 고품질 성우 음색, 잠금화면 미디어 컨트롤·백그라운드 재생 안정적
- **단점**: 파일 총용량 증가(약 15~25MB), 대본 수정 시 재녹음 필요, 문단별 자동 하이라이트를 쓰려면 타임스탬프 매핑 추가 필요

### 방안 C. 하이브리드 구조 (권장 설계)
- 코드 구조는 처음부터 **`audioSrc`(MP3 경로, 선택) 우선 → 없으면 Web Speech API 자동 폴백**으로 설계합니다.
- 우선 **방안 A(Web Speech API)**로 빠르게 적용해 실제 모바일 현장에서 테스트하고, 추후 핵심 명소만 MP3 파일 경로를 추가해 업그레이드할 수 있습니다.

---

## 4. 파일 및 모듈 설계

### 4.1 신규 파일
1. **`italy/audio_guides.js`** — 오디오 가이드 전용 원고 데이터
   ```js
   const AUDIO_GUIDES = {
     "밀라노 중앙역": {
       title: "1. 밀라노 중앙역",
       subtitle: "도시의 자부심과 역사의 상처를 간직한 거대한 관문",
       audioSrc: null, // 추후 MP3 연결 시 "audio/milano_01.mp3"
       paragraphs: [
         "밀라노 여행의 첫 번째 장소는 밀라노 중앙역입니다.",
         "이곳에 도착하면 우선 역 앞 광장인 피아차 두카 다오스타에서..."
       ]
     },
     // ... 나머지 6개 장소
   };
   ```
   - `italy_guides.js`(요약 팝업용)와 분리하여 장문의 오디오 스크립트 유지보수가 쉽도록 구성합니다.

2. **`italy/js/audio-guide.js`** — 오디오 재생/동기화 컨트롤러 (`AudioGuideController`)
   - **상태**: `activePlace`, `status` (`idle` | `playing` | `paused`), `currentParaIndex`, `rate` (`0.9` / `1.0` / `1.2` / `1.5`), `mode` (`tts` | `audio`)
   - **주요 메서드**:
     - `play(placeName, startIdx = 0)`: 기존 재생 정지 후 지정 장소 재생 시작
     - `togglePlayPause(placeName)`: 재생 중 ↔ 일시정지 전환
     - `stop()`: `speechSynthesis.cancel()` 및 `<audio>` 정지, 상태 초기화
     - `setRate(rate)`: 배속 변경(즉시 반영)
     - `jumpTo(index)`: 특정 문단 클릭 시 해당 문단부터 재생
   - **안정성 처리**:
     - 장문 문단은 마침표/줄바꿈 기준 적정 길이(예: 120~180자)로 내부 청킹해 Chrome 15초 중단 현상 방지
     - 다른 탭 이동(`Store.subscribe('tabChange', ...)`), `pagehide` 시 자동 정지 처리

### 4.2 기존 파일 수정 범위
- **`italy/index.html`**
  - `<script src="audio_guides.js?v=..."></script>` 및 `<script src="js/audio-guide.js?v=..."></script>` 로드 추가 (캐시 버스팅 버전 갱신)
- **`italy/js/ui-components.js`**
  - `renderChecklist()` 확장:
    - 각 행에 클릭 가능한 제목 영역 + `🎧` 배지(`AUDIO_GUIDES[p.name]` 보유 시) + 접힘/펼침 화살표(`▼`) 추가
    - 행 아래에 `<div class="checklist-guide-panel" id="checklist-panel-...">` 아코디언 영역 렌더링
  - `toggleChecklistGuide(placeName)` 추가:
    - 패널 열기/닫기 및 열림 시 `AudioGuideController.play(placeName)` 호출, 닫힘 시 `AudioGuideController.stop()` 호출
  - `toggleChecklist(name)` 개선:
    - 전체 `renderChecklist()` 재렌더링으로 인해 열린 아코디언과 오디오 재생이 끊기지 않도록 **해당 항목의 체크 상태 UI(체크박스·테두리·취소선)만 부분 갱신**
- **`italy/js/app.js`**
  - `tabChange` 이벤트에서 `tab !== 'checklist'`일 때 `AudioGuideController.stop()` 호출
- **`italy/css/styles.css`**
  - `.checklist-item-card`, `.checklist-audio-bar` (재생/일시정지/정지/배속 버튼), `.checklist-guide-body`, `.audio-para.active` (현재 낭독 문단 강조) 스타일 추가
- **`sw.js`**
  - `CACHE_NAME` 버전 업 및 `./italy/audio_guides.js`, `./italy/js/audio-guide.js` 에셋 추가

---

## 5. 단계별 작업 순서

| 단계 | 작업 내용 | 주요 대상 파일 |
| :---: | :--- | :--- |
| **1단계** | 첨부 원고 7편을 문단 단위로 정제해 `AUDIO_GUIDES` 데이터 구축 | `italy/audio_guides.js` |
| **2단계** | `AudioGuideController` 구현 (TTS 문단 순차 재생·배속·정지 + MP3 하이브리드 지원) | `italy/js/audio-guide.js` |
| **3단계** | 체크리스트 UI 아코디언 확장, 오디오 컨트롤 바, 문단 하이라이트·부분 체크 갱신 구현 | `italy/js/ui-components.js`, `italy/css/styles.css` |
| **4단계** | 앱 탭 전환 정지 연동, 스크립트 로드 및 서비스 워커 캐시 갱신 | `italy/index.html`, `italy/js/app.js`, `sw.js` |
| **5단계** | 문법 검사(`node --check`) 및 데스크탑·모바일 브라우저 동작 확인 | 전체 |

---

## 6. 적용 전 검토 / 결정 필요 사항

계획서 검토 시 아래 항목에 대해 선호하시는 방향을 확인해 주시면 그에 맞춰 바로 구현하겠습니다.

1. **오디오 재생 방식**: 1단계로 **브라우저 내장 TTS (`Web Speech API`)**를 우선 적용할까요, 아니면 **별도 MP3 파일**을 준비해 연결하는 형태로 갈까요? (현재 계획서는 TTS 우선 + MP3 교체 가능한 하이브리드 기준)
2. **펼침 시 자동 재생**: 관광지를 클릭해 내용을 펼치면 **즉시 오디오가 자동 재생**되게 할까요? (상단에 ⏸ 일시정지 / ⏹ 정지 버튼 상시 배치)
3. **다른 탭 이동 시 동작**: 체크리스트에서 오디오를 듣다가 `🗺️ 동선`이나 `📍 지도` 등을 볼 때 **오디오를 계속 재생(하단 미니 플레이어)**할지, 아니면 **체크리스트 탭을 벗어나면 자동 정지**할지 선택이 필요합니다.
4. **`코르소 가리발디 거리` 표시명**: 체크리스트 상에서 `코르소 가리발디 거리 (산타 마리아 인코로나타)`처럼 부제를 함께 표시할지, 기존 이름(`코르소 가리발디 거리`)만 유지할지 확인 부탁드립니다.
