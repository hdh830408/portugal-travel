// ═══════════════════════════════════════════════════════════════════════════
// 🌦️ REAL-TIME WEATHER SERVICE (Open-Meteo API · API 키 불필요 · 20분 캐시)
// ═══════════════════════════════════════════════════════════════════════════

const WeatherService = (() => {
  const API_BASE = 'https://api.open-meteo.com/v1/forecast';
  const CACHE_KEY = 'it_weather_cache_v1';
  const CACHE_TTL_MS = 20 * 60 * 1000;
  const FETCH_TIMEOUT_MS = 8500;

  const WEATHER_LOCATIONS = [
    {
      id: 'milano',
      name: '밀라노',
      sub: '두오모 · 신도심',
      region: 'milano',
      days: ['DAY 1'],
      lat: 45.4642,
      lon: 9.1900,
      elev: 122,
      mayNorm: '5월 평년 14~23°C · 맑고 온화'
    },
    {
      id: 'carezza',
      name: '카레짜 · 노바 레반테',
      sub: '벨슈노펜 · 호수',
      region: 'dolomiti',
      days: ['DAY 2'],
      lat: 46.4106,
      lon: 11.5761,
      elev: 1520,
      mayNorm: '5월 평년 6~16°C · 산악 일교차'
    },
    {
      id: 'pordoi',
      name: '파소 포르도이',
      sub: '사스 포르도이 · 고개',
      region: 'dolomiti',
      days: ['DAY 2'],
      lat: 46.4876,
      lon: 11.8124,
      elev: 2239,
      mayNorm: '5월 평년 -1~9°C · 강풍·방한'
    },
    {
      id: 'seceda',
      name: '세체다 · 오르티세이',
      sub: '알페 디 시우시 · 능선',
      region: 'dolomiti',
      days: ['DAY 3'],
      lat: 46.5975,
      lon: 11.7244,
      elev: 2519,
      mayNorm: '5월 평년 0~10°C · 경량패딩 필수'
    },
    {
      id: 'braies',
      name: '브라이에스 호수',
      sub: 'P3 · 호수 산책로',
      region: 'dolomiti',
      days: ['DAY 3'],
      lat: 46.6943,
      lon: 12.0854,
      elev: 1496,
      mayNorm: '5월 평년 5~15°C · 소나기 대비'
    },
    {
      id: 'trecime',
      name: '트레치메 · 아우론조',
      sub: '라바레도 · 미주리나',
      region: 'dolomiti',
      days: ['DAY 4'],
      lat: 46.6122,
      lon: 12.2953,
      elev: 2333,
      mayNorm: '5월 평년 0~9°C · 잔설·강풍 주의'
    },
    {
      id: 'venezia',
      name: '베네치아',
      sub: '산마르코 · 본섬',
      region: 'venezia',
      days: ['DAY 4', 'DAY 5'],
      lat: 45.4342,
      lon: 12.3388,
      elev: 2,
      mayNorm: '5월 평년 14~22°C · 바닷바람'
    },
    {
      id: 'sangimignano',
      name: '산지미냐노',
      sub: '치스테르나 · 두오모',
      region: 'tuscany',
      days: ['DAY 5'],
      lat: 43.4677,
      lon: 11.0432,
      elev: 324,
      mayNorm: '5월 평년 12~23°C · 오후 맑음'
    },
    {
      id: 'siena',
      name: '시에나',
      sub: '캄포 광장 · 대성당',
      region: 'siena',
      days: ['DAY 5', 'DAY 6'],
      lat: 43.3188,
      lon: 11.3308,
      elev: 322,
      mayNorm: '5월 평년 12~23°C · 쾌적'
    },
    {
      id: 'valdorcia',
      name: '발도르차 · 피엔차',
      sub: '산퀴리코 · 비뇨니',
      region: 'tuscany',
      days: ['DAY 6 오후'],
      lat: 43.0768,
      lon: 11.6788,
      elev: 491,
      mayNorm: '5월 평년 12~24°C · 구릉 드라이브'
    },
    {
      id: 'civita',
      name: '시비타 디 반뇨레쪼',
      sub: '보행교 · 오르비에토',
      region: 'tuscany',
      days: ['DAY 6 오후'],
      lat: 42.6279,
      lon: 12.1135,
      elev: 443,
      mayNorm: '5월 평년 13~24°C · 바람/미끄럼'
    },
    {
      id: 'roma',
      name: '로마',
      sub: '산 피에트로 · 아우렐리오 숙소',
      region: 'roma',
      days: ['DAY 6 오후'],
      lat: 41.8975,
      lon: 12.4480,
      elev: 45,
      mayNorm: '5월 평년 14~25°C · 초여름 맑음'
    }
  ];

  const REGION_FILTERS = [
    { key: 'all', label: '🌍 전체' },
    { key: 'milano', label: '🏛️ 밀라노' },
    { key: 'dolomiti', label: '🏔️ 돌로미티' },
    { key: 'venezia', label: '🛶 베네치아' },
    { key: 'tuscany_siena', label: '🍷 토스카나·시에나' },
    { key: 'roma', label: '🏺 로마' }
  ];

  const WMO_INFO = {
    0: { icon: '☀️', nightIcon: '🌙', label: '맑음', badge: 'ok' },
    1: { icon: '🌤️', nightIcon: '🌙', label: '대체로 맑음', badge: 'ok' },
    2: { icon: '⛅', nightIcon: '☁️', label: '구름 조금', badge: 'ok' },
    3: { icon: '☁️', nightIcon: '☁️', label: '흐림', badge: 'muted' },
    45: { icon: '🌫️', nightIcon: '🌫️', label: '안개', badge: 'warn' },
    48: { icon: '🌫️', nightIcon: '🌫️', label: '서리 안개', badge: 'warn' },
    51: { icon: '🌦️', nightIcon: '🌧️', label: '약한 이슬비', badge: 'rain' },
    53: { icon: '🌦️', nightIcon: '🌧️', label: '이슬비', badge: 'rain' },
    55: { icon: '🌧️', nightIcon: '🌧️', label: '강한 이슬비', badge: 'rain' },
    56: { icon: '🌧️', nightIcon: '🌧️', label: '어는 이슬비', badge: 'warn' },
    57: { icon: '🌧️', nightIcon: '🌧️', label: '강한 어는 비', badge: 'warn' },
    61: { icon: '🌦️', nightIcon: '🌧️', label: '약한 비', badge: 'rain' },
    63: { icon: '🌧️', nightIcon: '🌧️', label: '비', badge: 'rain' },
    65: { icon: '⛈️', nightIcon: '⛈️', label: '강한 비', badge: 'warn' },
    66: { icon: '🌨️', nightIcon: '🌨️', label: '어는 비', badge: 'warn' },
    67: { icon: '🌨️', nightIcon: '🌨️', label: '강한 어는 비', badge: 'warn' },
    71: { icon: '🌨️', nightIcon: '🌨️', label: '약한 눈', badge: 'snow' },
    73: { icon: '❄️', nightIcon: '❄️', label: '눈', badge: 'snow' },
    75: { icon: '❄️', nightIcon: '❄️', label: '폭설', badge: 'warn' },
    77: { icon: '🌨️', nightIcon: '🌨️', label: '싸락눈', badge: 'snow' },
    80: { icon: '🌦️', nightIcon: '🌧️', label: '약한 소나기', badge: 'rain' },
    81: { icon: '🌧️', nightIcon: '🌧️', label: '소나기', badge: 'rain' },
    82: { icon: '⛈️', nightIcon: '⛈️', label: '강한 소나기', badge: 'warn' },
    85: { icon: '🌨️', nightIcon: '🌨️', label: '약한 눈보라', badge: 'snow' },
    86: { icon: '❄️', nightIcon: '❄️', label: '강한 눈보라', badge: 'warn' },
    95: { icon: '⛈️', nightIcon: '⛈️', label: '뇌우', badge: 'warn' },
    96: { icon: '⛈️', nightIcon: '⛈️', label: '우박 뇌우', badge: 'warn' },
    99: { icon: '⛈️', nightIcon: '⛈️', label: '강한 우박 뇌우', badge: 'warn' }
  };

  let state = {
    dataById: {},
    myLocationData: null,
    fetchedAt: 0,
    isFromCache: false,
    isLoading: false,
    error: null,
    activeFilter: 'all',
    focusedLocationId: null,
    expandedHourlyIds: new Set()
  };

  let inflightPromise = null;

  function escapeHtml(str) {
    if (typeof esc === 'function') return esc(str);
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getWmo(code, isDay = 1) {
    const info = WMO_INFO[Number(code)] || { icon: '🌡️', nightIcon: '🌡️', label: '기상 정보', badge: 'muted' };
    return {
      icon: isDay === 0 ? info.nightIcon : info.icon,
      label: info.label,
      badge: info.badge
    };
  }

  function roundTemp(val) {
    return typeof val === 'number' && !isNaN(val) ? Math.round(val) : '-';
  }

  function formatWindMs(kmh) {
    if (typeof kmh !== 'number' || isNaN(kmh)) return '-';
    return `${kmh.toFixed(0)}km/h`;
  }

  function getItalyClockText() {
    try {
      return new Intl.DateTimeFormat('ko-KR', {
        timeZone: 'Europe/Rome',
        month: 'numeric',
        day: 'numeric',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(new Date());
    } catch (e) {
      return '';
    }
  }

  function formatUpdatedTime(ts) {
    if (!ts) return '미조회';
    try {
      return new Intl.DateTimeFormat('ko-KR', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(new Date(ts));
    } catch (e) {
      return '';
    }
  }

  function formatDayLabel(dateStr, idx) {
    if (idx === 0) return '오늘';
    if (idx === 1) return '내일';
    try {
      const [y, m, d] = dateStr.split('-').map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d));
      const wk = ['일', '월', '화', '수', '목', '금', '토'][dt.getUTCDay()];
      return `${m}/${d}(${wk})`;
    } catch (e) {
      return dateStr;
    }
  }

  function buildAdvisories(loc, payload) {
    const cur = payload?.current || {};
    const daily = payload?.daily || {};
    const popToday = Array.isArray(daily.precipitation_probability_max) ? (daily.precipitation_probability_max[0] || 0) : 0;
    const windMax = Math.max(cur.wind_speed_10m || 0, (Array.isArray(daily.wind_speed_10m_max) ? daily.wind_speed_10m_max[0] : 0) || 0);
    const code = Number(cur.weather_code);
    const temp = cur.temperature_2m;
    const adv = [];

    if (windMax >= 35) adv.push({ text: '🌬️ 강풍 주의 (케이블카/전망대 확인)', cls: 'warn' });
    else if (loc.region === 'dolomiti' && windMax >= 25) adv.push({ text: '💨 능선 바람 다소 강함', cls: 'info' });

    if (popToday >= 60 || [55, 63, 65, 81, 82, 95, 96, 99].includes(code)) {
      adv.push({ text: '☔ 우산·방수 자켓 권장', cls: 'rain' });
    } else if (popToday >= 35) {
      adv.push({ text: '🌦️ 소나기 가능성', cls: 'info' });
    }

    if ((typeof temp === 'number' && temp <= 3) || [71, 73, 75, 77, 85, 86].includes(code)) {
      adv.push({ text: '🧥 보온·방한 복장 필수', cls: 'snow' });
    }
    return adv;
  }

  function loadCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.dataById || typeof parsed.fetchedAt !== 'number') return null;
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function saveCache(dataById, fetchedAt) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ dataById, fetchedAt }));
    } catch (e) {}
  }

  function buildOpenMeteoUrl(locs) {
    const lats = locs.map(l => l.lat.toFixed(4)).join(',');
    const lons = locs.map(l => l.lon.toFixed(4)).join(',');
    const params = new URLSearchParams({
      latitude: lats,
      longitude: lons,
      current: 'temperature_2m,apparent_temperature,relative_humidity_2m,is_day,precipitation,weather_code,wind_speed_10m',
      hourly: 'temperature_2m,precipitation_probability,weather_code,wind_speed_10m',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max',
      timezone: 'Europe/Rome',
      forecast_days: '7'
    });
    return `${API_BASE}?${params.toString()}`;
  }

  async function fetchJsonWithTimeout(url) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS) : null;
    try {
      const res = await fetch(url, controller ? { signal: controller.signal } : undefined);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function ensureLoaded(force = false) {
    const now = Date.now();
    if (!force && state.fetchedAt && (now - state.fetchedAt) < CACHE_TTL_MS && Object.keys(state.dataById).length > 0) {
      return state.dataById;
    }

    if (!force) {
      const cached = loadCache();
      if (cached && Object.keys(cached.dataById).length > 0) {
        state.dataById = cached.dataById;
        state.fetchedAt = cached.fetchedAt;
        state.isFromCache = true;
        refreshUI();
        if ((now - cached.fetchedAt) < CACHE_TTL_MS) {
          return state.dataById;
        }
      }
    }

    if (inflightPromise) return inflightPromise;

    state.isLoading = true;
    state.error = null;
    refreshModalHeaderStatus();

    inflightPromise = (async () => {
      try {
        const json = await fetchJsonWithTimeout(buildOpenMeteoUrl(WEATHER_LOCATIONS));
        const list = Array.isArray(json) ? json : [json];
        const nextMap = {};
        WEATHER_LOCATIONS.forEach((loc, idx) => {
          if (list[idx] && list[idx].current) {
            nextMap[loc.id] = list[idx];
          }
        });
        if (Object.keys(nextMap).length === 0) {
          throw new Error('날씨 데이터를 받지 못했습니다.');
        }
        state.dataById = nextMap;
        state.fetchedAt = Date.now();
        state.isFromCache = false;
        state.error = null;
        saveCache(nextMap, state.fetchedAt);
        if (force && typeof Toast !== 'undefined') {
          Toast.show('🌤️ 이탈리아 실시간 날씨를 업데이트했습니다.');
        }
        return state.dataById;
      } catch (err) {
        state.error = Object.keys(state.dataById).length > 0
          ? '실시간 갱신 실패 (저장된 최근 데이터 표시 중)'
          : '날씨 정보를 불러오지 못했습니다. 네트워크를 확인 후 다시 시도해 주세요.';
        if (force && typeof Toast !== 'undefined') {
          Toast.show('⚠️ 날씨 정보를 새로고침하지 못했습니다.');
        }
        return state.dataById;
      } finally {
        state.isLoading = false;
        inflightPromise = null;
        refreshUI();
      }
    })();

    return inflightPromise;
  }

  function fetchMyLocationWeather() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      Toast?.show?.('❌ 위치 정보를 지원하지 않는 브라우저입니다.');
      return;
    }
    Toast?.show?.('📍 현재 위치 날씨를 확인하는 중...');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const url = buildOpenMeteoUrl([{ lat: pos.coords.latitude, lon: pos.coords.longitude }]);
          const json = await fetchJsonWithTimeout(url);
          const payload = Array.isArray(json) ? json[0] : json;
          if (!payload || !payload.current) throw new Error('Invalid payload');
          state.myLocationData = {
            id: 'mylocation',
            name: '내 현재 위치',
            sub: `위도 ${pos.coords.latitude.toFixed(2)} · 경도 ${pos.coords.longitude.toFixed(2)}`,
            region: 'all',
            days: [],
            elev: Math.round(payload.elevation || 0),
            mayNorm: '실시간 GPS 기준',
            payload
          };
          renderModalBody();
          Toast?.show?.('📍 현재 위치 날씨를 가져왔습니다.');
        } catch (e) {
          Toast?.show?.('⚠️ 현재 위치 날씨 조회에 실패했습니다.');
        }
      },
      () => {
        Toast?.show?.('❌ 위치 권한을 확인해 주세요.');
      },
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 120000 }
    );
  }

  function extractHourlySlots(payload) {
    const hourly = payload?.hourly;
    const curTime = payload?.current?.time;
    if (!hourly || !Array.isArray(hourly.time)) return [];

    let startIdx = 0;
    if (curTime) {
      const hourPrefix = curTime.slice(0, 13);
      const found = hourly.time.findIndex(t => t.slice(0, 13) >= hourPrefix);
      if (found >= 0) startIdx = found;
    }

    const slots = [];
    for (let i = startIdx; i < hourly.time.length && slots.length < 8; i += 3) {
      const timeStr = hourly.time[i] || '';
      const hourPart = timeStr.slice(11, 13);
      slots.push({
        label: `${hourPart}시`,
        temp: roundTemp(hourly.temperature_2m?.[i]),
        pop: hourly.precipitation_probability?.[i] ?? 0,
        code: hourly.weather_code?.[i] ?? 0
      });
    }
    return slots;
  }

  function getFilteredLocations() {
    if (state.activeFilter === 'all') return WEATHER_LOCATIONS;
    if (state.activeFilter === 'tuscany_siena') {
      return WEATHER_LOCATIONS.filter(l => l.region === 'tuscany' || l.region === 'siena');
    }
    return WEATHER_LOCATIONS.filter(l => l.region === state.activeFilter);
  }

  function getFilterKeyForDay(dayKey) {
    if (!dayKey) return 'all';
    if (dayKey === 'DAY 1') return 'milano';
    if (dayKey === 'DAY 2' || dayKey === 'DAY 3') return 'dolomiti';
    if (dayKey === 'DAY 4') return 'all';
    if (dayKey === 'DAY 5') return 'all';
    if (dayKey === 'DAY 6' || dayKey === 'DAY 6 오후') return 'tuscany_siena';
    return 'all';
  }

  function renderLocationCardHtml(loc, payload, isMyLocation = false) {
    const cur = payload?.current;
    const daily = payload?.daily;
    if (!cur) {
      return `
        <div class="weather-loc-card weather-loc-loading" id="weather-card-${escapeHtml(loc.id)}">
          <div class="weather-loc-top">
            <div>
              <div class="weather-loc-name">${escapeHtml(loc.name)}</div>
              <div class="weather-loc-sub">${escapeHtml(loc.sub)} · 해발 약 ${loc.elev}m</div>
            </div>
            <div class="weather-loc-temp-skeleton">불러오는 중...</div>
          </div>
        </div>
      `;
    }

    const wmo = getWmo(cur.weather_code, cur.is_day);
    const elevDisplay = typeof payload.elevation === 'number' ? Math.round(payload.elevation) : loc.elev;
    const todayMax = roundTemp(daily?.temperature_2m_max?.[0]);
    const todayMin = roundTemp(daily?.temperature_2m_min?.[0]);
    const todayPop = daily?.precipitation_probability_max?.[0] ?? 0;
    const advisories = buildAdvisories(loc, payload);
    const hourlySlots = extractHourlySlots(payload);
    const isExpanded = state.expandedHourlyIds.has(loc.id) || state.focusedLocationId === loc.id;
    const isFocused = state.focusedLocationId === loc.id;
    const dayBadges = (loc.days || []).map(d => `<span class="weather-day-badge">${escapeHtml(d)}</span>`).join('');

    const forecastDays = (daily?.time || []).slice(0, 7).map((dStr, idx) => {
      const dwmo = getWmo(daily.weather_code?.[idx], 1);
      const dMax = roundTemp(daily.temperature_2m_max?.[idx]);
      const dMin = roundTemp(daily.temperature_2m_min?.[idx]);
      const dPop = daily.precipitation_probability_max?.[idx] ?? 0;
      return `
        <div class="weather-daily-cell">
          <div class="weather-daily-day">${escapeHtml(formatDayLabel(dStr, idx))}</div>
          <div class="weather-daily-icon" title="${escapeHtml(dwmo.label)}">${dwmo.icon}</div>
          <div class="weather-daily-temps"><span class="hi">${dMax}°</span>/<span class="lo">${dMin}°</span></div>
          <div class="weather-daily-pop">${dPop > 0 ? `💧${dPop}%` : '—'}</div>
        </div>
      `;
    }).join('');

    return `
      <div class="weather-loc-card ${isFocused ? 'focused' : ''} ${isMyLocation ? 'my-location' : ''}" id="weather-card-${escapeHtml(loc.id)}">
        <div class="weather-loc-top">
          <div class="weather-loc-left">
            <div class="weather-loc-title-row">
              <span class="weather-loc-name">${isMyLocation ? '📍 ' : ''}${escapeHtml(loc.name)}</span>
              ${dayBadges}
            </div>
            <div class="weather-loc-sub">${escapeHtml(loc.sub)} · 해발 ${elevDisplay}m</div>
            <div class="weather-loc-norm">${escapeHtml(loc.mayNorm)}</div>
          </div>
          <div class="weather-loc-right">
            <div class="weather-loc-main">
              <span class="weather-loc-icon">${wmo.icon}</span>
              <span class="weather-loc-temp">${roundTemp(cur.temperature_2m)}°</span>
            </div>
            <div class="weather-loc-cond">${escapeHtml(wmo.label)} · 체감 ${roundTemp(cur.apparent_temperature)}°</div>
          </div>
        </div>

        <div class="weather-loc-metrics">
          <span>오늘 <b>${todayMin}°~${todayMax}°</b></span>
          <span>💧 강수확률 <b>${todayPop}%</b></span>
          <span>💨 바람 <b>${formatWindMs(cur.wind_speed_10m)}</b></span>
          <span>💦 습도 <b>${cur.relative_humidity_2m ?? '-'}%</b></span>
        </div>

        ${advisories.length ? `
          <div class="weather-adv-row">
            ${advisories.map(a => `<span class="weather-adv-pill ${a.cls}">${escapeHtml(a.text)}</span>`).join('')}
          </div>
        ` : ''}

        <button type="button" class="weather-expand-btn" onclick="WeatherService.toggleCardDetail('${escapeHtml(loc.id)}')">
          ${isExpanded ? '▲ 시간별 · 7일 예보 접기' : '▼ 시간별(3시간) · 7일 예보 보기'}
        </button>

        ${isExpanded ? `
          <div class="weather-detail-box">
            <div class="weather-detail-title">⏱️ 시간대별 예보 (이탈리아 현지 시각)</div>
            <div class="weather-hourly-strip">
              ${hourlySlots.map(s => {
                const hw = getWmo(s.code, 1);
                return `
                  <div class="weather-hourly-cell">
                    <div class="weather-hourly-time">${escapeHtml(s.label)}</div>
                    <div class="weather-hourly-icon">${hw.icon}</div>
                    <div class="weather-hourly-temp">${s.temp}°</div>
                    <div class="weather-hourly-pop">${s.pop}%</div>
                  </div>
                `;
              }).join('')}
            </div>
            <div class="weather-detail-title" style="margin-top:10px;">📆 7일 주간 예보</div>
            <div class="weather-daily-strip">${forecastDays}</div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function refreshModalHeaderStatus() {
    const statusEl = document.getElementById('weatherModalStatus');
    if (!statusEl) return;
    const clock = getItalyClockText();
    const updated = state.fetchedAt ? formatUpdatedTime(state.fetchedAt) : '';
    const loadingText = state.isLoading ? ' · 🔄 불러오는 중...' : '';
    const cacheText = state.isFromCache ? ' (캐시)' : '';
    const errText = state.error ? ` · ⚠️ ${state.error}` : '';
    statusEl.textContent = `🇮🇹 현지 ${clock}${updated ? ` · 갱신 ${updated}${cacheText}` : ''}${loadingText}${errText}`;

    const headerBtnTemp = document.getElementById('headerWeatherTemp');
    if (headerBtnTemp) {
      const milanTemp = state.dataById.milano?.current?.temperature_2m;
      const romaTemp = state.dataById.roma?.current?.temperature_2m;
      const sampleTemp = typeof milanTemp === 'number' ? milanTemp : romaTemp;
      headerBtnTemp.textContent = typeof sampleTemp === 'number' ? `${Math.round(sampleTemp)}°` : '날씨';
    }
  }

  function renderModalBody() {
    const bodyEl = document.getElementById('weatherModalBody');
    if (!bodyEl) return;

    refreshModalHeaderStatus();

    const filterHtml = `
      <div class="weather-filter-row">
        ${REGION_FILTERS.map(f => `
          <button type="button" class="weather-filter-pill ${state.activeFilter === f.key ? 'active' : ''}" onclick="WeatherService.setFilter('${f.key}')">${escapeHtml(f.label)}</button>
        `).join('')}
      </div>
    `;

    const myLocHtml = state.myLocationData
      ? renderLocationCardHtml(state.myLocationData, state.myLocationData.payload, true)
      : '';

    const locs = getFilteredLocations();
    const cardsHtml = locs.map(loc => renderLocationCardHtml(loc, state.dataById[loc.id])).join('');

    bodyEl.innerHTML = filterHtml + myLocHtml + `<div class="weather-cards-list">${cardsHtml}</div>`;

    if (state.focusedLocationId) {
      setTimeout(() => {
        const target = document.getElementById(`weather-card-${state.focusedLocationId}`);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 40);
    }
  }

  function buildChipHtml(loc) {
    const payload = state.dataById[loc.id];
    if (!payload || !payload.current) {
      return `<button type="button" class="weather-mini-chip loading" onclick="event.stopPropagation(); WeatherService.openModal('${escapeHtml(loc.id)}')">🌤️ ${escapeHtml(loc.name)} ···</button>`;
    }
    const wmo = getWmo(payload.current.weather_code, payload.current.is_day);
    const temp = roundTemp(payload.current.temperature_2m);
    const pop = payload.daily?.precipitation_probability_max?.[0] ?? 0;
    const popStr = pop >= 30 ? ` · 💧${pop}%` : '';
    return `<button type="button" class="weather-mini-chip" onclick="event.stopPropagation(); WeatherService.openModal('${escapeHtml(loc.id)}')">${wmo.icon} <b>${escapeHtml(loc.name)}</b> ${temp}°${popStr}</button>`;
  }

  function refreshAllInlineWidgets() {
    refreshModalHeaderStatus();

    // 1) 일정 / 동선 탭의 일차별 스트립
    document.querySelectorAll('.weather-day-strip[data-weather-day]').forEach(el => {
      const dayKey = el.dataset.weatherDay;
      const locs = WEATHER_LOCATIONS.filter(l => l.days.includes(dayKey));
      if (!locs.length) {
        el.style.display = 'none';
        return;
      }
      el.style.display = 'flex';
      el.innerHTML = `
        <span class="weather-strip-label">🌤️ 실시간</span>
        <div class="weather-strip-chips">${locs.map(buildChipHtml).join('')}</div>
      `;
    });

    // 2) 돌로미티 · 토스카나 · 시에나 지역 탭 요약 카드
    document.querySelectorAll('.weather-region-card[data-weather-region]').forEach(el => {
      const regionKey = el.dataset.weatherRegion;
      const locs = regionKey === 'tuscany'
        ? WEATHER_LOCATIONS.filter(l => l.region === 'tuscany' || l.region === 'siena')
        : WEATHER_LOCATIONS.filter(l => l.region === regionKey);
      if (!locs.length) return;

      const titleMap = {
        dolomiti: '🏔️ 돌로미티 주요 고개·산악 실시간 날씨',
        tuscany: '🍷 토스카나·시에나 실시간 날씨',
        siena: '🐎 시에나 실시간 날씨'
      };

      el.innerHTML = `
        <div class="weather-region-head">
          <span>${titleMap[regionKey] || '🌤️ 지역 실시간 날씨'}</span>
          <button type="button" class="weather-region-more" onclick="WeatherService.openModal(null, '${regionKey === 'tuscany' || regionKey === 'siena' ? 'tuscany_siena' : regionKey}')">7일 예보 →</button>
        </div>
        <div class="weather-strip-chips">${locs.map(buildChipHtml).join('')}</div>
      `;
    });
  }

  function refreshUI() {
    refreshAllInlineWidgets();
    const modal = document.getElementById('weatherModal');
    if (modal && modal.classList.contains('open')) {
      renderModalBody();
    }
  }

  function openModal(locationId = null, regionFilter = null) {
    const modal = document.getElementById('weatherModal');
    if (!modal) return;

    if (regionFilter) {
      state.activeFilter = regionFilter;
    } else if (locationId) {
      const loc = WEATHER_LOCATIONS.find(l => l.id === locationId);
      if (loc) {
        state.activeFilter = (loc.region === 'tuscany' || loc.region === 'siena') ? 'tuscany_siena' : loc.region;
      }
    } else if (typeof AppState !== 'undefined') {
      if (AppState.tab === 'dolomiti') state.activeFilter = 'dolomiti';
      else if (AppState.tab === 'tuscany' || AppState.tab === 'siena') state.activeFilter = 'tuscany_siena';
      else if (AppState.tab === 'route' && AppState.route?.day) {
        state.activeFilter = getFilterKeyForDay(AppState.route.day);
      }
    }

    state.focusedLocationId = locationId || null;
    if (locationId) state.expandedHourlyIds.add(locationId);

    modal.classList.add('open');
    renderModalBody();
    ensureLoaded(false);
  }

  function closeModal() {
    const modal = document.getElementById('weatherModal');
    if (modal) modal.classList.remove('open');
  }

  function setFilter(filterKey) {
    state.activeFilter = filterKey || 'all';
    state.focusedLocationId = null;
    renderModalBody();
  }

  function toggleCardDetail(locId) {
    if (!locId) return;
    if (state.expandedHourlyIds.has(locId)) {
      state.expandedHourlyIds.delete(locId);
      if (state.focusedLocationId === locId) state.focusedLocationId = null;
    } else {
      state.expandedHourlyIds.add(locId);
    }
    renderModalBody();
  }

  function init() {
    const cached = loadCache();
    if (cached && Object.keys(cached.dataById).length > 0) {
      state.dataById = cached.dataById;
      state.fetchedAt = cached.fetchedAt;
      state.isFromCache = true;
    }
    refreshAllInlineWidgets();
    // 초기 화면 렌더링을 방해하지 않도록 비동기 프리페치
    setTimeout(() => { ensureLoaded(false); }, 150);
  }

  return {
    WEATHER_LOCATIONS,
    getWmo,
    init,
    ensureLoaded,
    openModal,
    closeModal,
    setFilter,
    toggleCardDetail,
    fetchMyLocationWeather,
    refreshAllInlineWidgets
  };
})();

if (typeof window !== 'undefined') {
  window.WeatherService = WeatherService;
}
