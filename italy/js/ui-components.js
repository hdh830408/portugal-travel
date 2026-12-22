// ═══════════════════════════════════════════════════════════════════════════
// UI COMPONENTS & RENDERING HELPERS (Italy Travel Guide)
// ═══════════════════════════════════════════════════════════════════════════

function buildDayPills() {
  const days = ['all', ...ITINERARY.map(d => d.day)];
  const labels = { all: '전체' };
  ITINERARY.forEach(d => labels[d.day] = d.day.replace('DAY ', 'Day'));
  const container = document.getElementById('dayPills');
  if (container) {
    container.innerHTML = days.map(d =>
      `<div class="day-pill ${AppState.filters.food.day === d ? 'active' : ''}" data-day="${d}" onclick="selectDay('${d}')">${labels[d]}</div>`
    ).join('');
  }
}

function buildCatFilter() {
  const cats = ['all', ...FOOD_TYPES];
  const container = document.getElementById('catFilter');
  if (container) {
    container.innerHTML = cats.map(c =>
      `<div class="cat-btn ${AppState.filters.food.cat === c ? 'active' : ''}" onclick="selectCat('${c}')">${c === 'all' ? '전체' : TYPE_LABELS[c]}</div>`
    ).join('');
  }
}

function buildLandmarkDayFilter() {
  const days = ['all', ...ITINERARY.map(d => d.day)];
  const labels = { all: '전체' };
  ITINERARY.forEach(d => labels[d.day] = d.day.replace('DAY ', 'Day'));
  const container = document.getElementById('landmarkDayPills');
  if (container) {
    container.innerHTML = days.map(d =>
      `<div class="day-pill ${AppState.filters.landmark.day === d ? 'active' : ''}" data-day="${d}" onclick="selectLandmarkDay('${d}')">${labels[d]}</div>`
    ).join('');
  }
}

function buildLandmarkCatFilter() {
  const cats = ['all', ...LANDMARK_TYPES];
  const container = document.getElementById('landmarkCatFilter');
  if (container) {
    container.innerHTML = cats.map(c =>
      `<div class="cat-btn ${AppState.filters.landmark.cat === c ? 'active' : ''}" onclick="selectLandmarkCat('${c}')">${c === 'all' ? '전체' : TYPE_LABELS[c]}</div>`
    ).join('');
  }
}

function buildRouteDaySelector() {
  const container = document.getElementById('routeDaySelector');
  if (!container || typeof ROUTES === 'undefined') return;
  const routeDays = Object.keys(ROUTES);
  if (routeDays.length > 0 && !ROUTES[AppState.route.day]) {
    AppState.route.day = routeDays[0];
  }
  container.innerHTML = routeDays.map(day =>
    `<button class="route-day-btn ${AppState.route.day === day ? 'active' : ''}" data-day="${day}" onclick="selectRouteDay('${day}')">${day}</button>`
  ).join('');
}

function buildPlaceEditorDayOptions() {
  const sel = document.getElementById('peDay');
  if (!sel || typeof ITINERARY === 'undefined') return;
  sel.innerHTML = ITINERARY.map(d => `<option value="${d.day}">${d.day} (${d.date || ''})</option>`).join('');
}

function renderFood() {
  const rawPlaces = DataService.getFilteredPlaces(AppState.filters.food).filter(p => FOOD_TYPES.includes(p.type));
  const seen = new Set();
  const places = rawPlaces.filter(p => {
    const key = AppState.filters.food.nearbyLandmark ? p.name : (p.name + p.day);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const container = document.getElementById('placeList');
  if (!container) return;
  container.innerHTML = '';

  if (places.length === 0) {
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';

    const icon = document.createElement('div');
    icon.className = 'icon';
    icon.textContent = '🍽️';
    emptyState.appendChild(icon);

    if (AppState.filters.food.nearbyLandmark) {
      emptyState.appendChild(document.createTextNode('주변에 등록된 맛집이 없어요'));
      emptyState.appendChild(document.createElement('br'));
      const small = document.createElement('small');
      small.style.color = 'var(--muted)';
      small.textContent = '필터를 해제하고 다시 검색해보세요';
      emptyState.appendChild(small);
    } else {
      emptyState.appendChild(document.createTextNode('검색 결과가 없어요'));
    }
    container.appendChild(emptyState);
    return;
  }

  places.forEach((p, i) => {
    const card = PlaceCard.create(p, i, {
      showDistance: true,
      showLandmarks: true
    });
    container.appendChild(card);
  });
}

function getFilteredLandmarksUI() {
  let places = PLACES.filter(p => LANDMARK_TYPES.includes(p.type));
  if (AppState.filters.landmark.day !== 'all') {
    places = places.filter(p => p.days && p.days.includes(AppState.filters.landmark.day));
  }
  if (AppState.filters.landmark.cat !== 'all') {
    places = places.filter(p => p.type === AppState.filters.landmark.cat);
  }
  if (AppState.filters.landmark.search) {
    const q = AppState.filters.landmark.search.toLowerCase();
    places = places.filter(p =>
      (p.name || '').toLowerCase().includes(q) ||
      (p.address || '').toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q)
    );
  }
  return places;
}

function renderLandmark() {
  const places = getFilteredLandmarksUI();
  const container = document.getElementById('landmarkList');
  if (!container) return;
  container.innerHTML = '';

  if (places.length === 0) {
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';
    emptyState.innerHTML = '<div class="icon">🏛️</div>검색 결과가 없어요';
    container.appendChild(emptyState);
    return;
  }

  places.forEach((p, i) => {
    const card = PlaceCard.create(p, i);
    container.appendChild(card);
  });
}

function getScheduleDataForDay(d) {
  const storageKey = 'it_schedule_' + d.day.replace(/\s+/g, '');
  let scheduleData = d.schedule;
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) scheduleData = parsed;
    }
  } catch (e) { }
  return scheduleData;
}

function renderScheduleBodyHtml(d) {
  const scheduleData = getScheduleDataForDay(d);
  const dayImages = [].concat((typeof ROUTES !== 'undefined' && ROUTES[d.day]?.image) || []);
  const imagesHtml = dayImages.map(src => `
    <a href="${src}" target="_blank" rel="noopener" onclick="event.stopPropagation()" style="display:block;margin-bottom:12px;">
      <img src="${src}" alt="${esc(d.day)} 일러스트" loading="lazy" style="width:100%;border-radius:10px;border:1px solid var(--border);display:block;">
    </a>`).join('');
  return `
    <div class="weather-day-strip" data-weather-day="${esc(d.day)}"></div>
    ${imagesHtml}
    <div class="schedule-list-container">
      ${scheduleData.map(s => `
        <div class="schedule-item">
          <span class="sched-time">${esc(s.time || '')}</span>
          <span class="sched-activity">${esc(s.activity)}${typeof getLCBadgeHtml === 'function' ? getLCBadgeHtml('', s.activity) : ''}</span>
        </div>
      `).join('')}
    </div>
    ${d.tips?.map(t => `<div class="tip-box">${esc(t)}</div>`).join('') || ''}
    <div style="font-size:11px;color:var(--muted);margin-top:8px">${esc(d.transport || '')}</div>
    <div class="schedule-card-actions">
      <button class="schedule-edit-btn" onclick="event.stopPropagation(); UI.editDaySchedule('${d.day}', this)">✏️ 일정 수정</button>
    </div>
  `;
}

function renderSchedule() {
  const container = document.getElementById('scheduleList');
  if (!container) return;

  container.innerHTML = APP_DATA.itinerary.map((d, idx) => {
    const isOpen = idx === 0 ? 'open' : '';

    return `
    <div class="day-card-full" id="schedule-${d.day.replace(/\s+/g, '')}" data-day="${esc(d.day)}">
      <div class="day-card-header ${isOpen}" onclick="toggleDay(this)">
        <span class="dc-num">${d.day}</span>
        <span class="dc-title">${esc(d.title)}</span>
        <span class="dc-chevron">▼</span>
      </div>
      <div class="day-card-body ${isOpen}">
        ${renderScheduleBodyHtml(d)}
      </div>
    </div>
  `;
  }).join('');

  if (typeof WeatherService !== 'undefined' && typeof WeatherService.refreshAllInlineWidgets === 'function') {
    WeatherService.refreshAllInlineWidgets();
  }
}

function editDaySchedule(dayKey, btn) {
  const cardFull = btn.closest('.day-card-full');
  const body = cardFull.querySelector('.day-card-body');
  const header = cardFull.querySelector('.day-card-header');
  if (!header.classList.contains('open')) {
    header.classList.add('open');
    body.classList.add('open');
  }

  const storageKey = 'it_schedule_' + dayKey.replace(/\s+/g, '');
  let scheduleItems = [];
  const saved = localStorage.getItem(storageKey);
  if (saved) {
    try { scheduleItems = JSON.parse(saved); } catch (e) { }
  } else {
    const defaultData = APP_DATA.itinerary.find(d => d.day === dayKey);
    if (defaultData) scheduleItems = defaultData.schedule;
  }

  const textContent = scheduleItems.map(s => `${s.time} - ${s.activity}`).join('\n');

  body.innerHTML = `
    <div class="schedule-editor-area" onclick="event.stopPropagation()">
      <div style="font-size:12px;color:var(--accent);margin-bottom:8px;font-weight:700;">${esc(dayKey)} 일정을 자유롭게 수정하세요.<br><span style="color:var(--muted);font-weight:400;font-size:11px;">형식: "시간 - 할 일" (예: 15:00 - 카페 가기)</span></div>
      <textarea id="dayScheduleEditor" class="schedule-textarea" rows="10">${esc(textContent)}</textarea>
      <div class="schedule-editor-actions">
        <button class="btn-cancel" onclick="UI.renderSchedule()">취소</button>
        <button class="btn-save" onclick="UI.saveDaySchedule('${dayKey}')">저장</button>
      </div>
    </div>
  `;
}

function saveDaySchedule(dayKey) {
  const textarea = document.getElementById('dayScheduleEditor');
  if (!textarea) return;

  const lines = textarea.value.split('\n').filter(l => l.trim() !== '');
  const parsedItems = lines.map(line => {
    const parts = line.split('-');
    if (parts.length > 1) {
      const time = parts[0].trim();
      const activity = parts.slice(1).join('-').trim();
      return { time, activity };
    }
    return { time: '•', activity: line.trim() };
  });

  const storageKey = 'it_schedule_' + dayKey.replace(/\s+/g, '');
  localStorage.setItem(storageKey, JSON.stringify(parsedItems));
  showToast(`✅ ${dayKey} 일정이 저장되었습니다.`);
  renderSchedule();
}

function renderRoute(routesData) {
  const container = document.getElementById('routeContent');
  if (!container) return;

  buildRouteDaySelector();

  const currentDay = AppState.route.day;
  let data = routesData[currentDay];
  if (!data) {
    container.innerHTML = '<div class="empty-state"><div class="icon">🗺️</div>등록된 동선이 아직 없어요</div>';
    return;
  }

  const customRouteJson = localStorage.getItem('it_route_' + currentDay.replace(/\s+/g, ''));
  if (customRouteJson) {
    try { data = JSON.parse(customRouteJson); } catch (e) { }
  }

  let html = `<div class="route-container">`;
  html += `<div class="route-summary" style="position:relative;">
    <div class="route-summary-title">${data.title}</div>
    <div class="route-summary-text">${data.subtitle}</div>
    <button class="schedule-edit-btn" onclick="UI.editRoute()" style="position:absolute; top: 12px; right: 12px; background: rgba(46,196,160,.15); border: 1px solid rgba(46,196,160,.3); color: var(--teal);">✏️ 수정</button>
  </div>`;
  html += `<div class="weather-day-strip" data-weather-day="${esc(currentDay)}" style="margin-bottom:12px;"></div>`;

  const routeImage = data.image || routesData[currentDay].image;
  [].concat(routeImage || []).forEach(src => {
    html += `<a href="${src}" target="_blank" rel="noopener" style="display:block;margin-bottom:14px;">
      <img src="${src}" alt="${esc(currentDay)} 동선 일러스트" loading="lazy" style="width:100%;border-radius:10px;border:1px solid var(--border);display:block;">
    </a>`;
  });

  data.sections.forEach((section, idx) => {
    html += `
      <div class="route-section">
        <div class="route-section-header">
          <div class="route-section-icon">${section.icon}</div>
          <div>
            <div class="route-section-title">${section.title}</div>
            <div class="route-section-time">${section.time}</div>
          </div>
        </div>
        <div class="route-places">
          ${(section.placeIds || section.places).map((item, i) => {
      const isId = Boolean(section.placeIds);
      const id = isId ? item : null;
      const name = isId ? (MASTER_PLACES[id]?.name || id) : item;
      const isHighlight = isId ? section.highlightIds?.includes(id) : section.highlights?.includes(name);

      return `<span class="route-place ${isHighlight ? 'highlight' : ''}" onclick="showPlaceFromRoute('${(isId ? id : name).replace(/'/g, "\\'")}')">${esc(name)}</span>${typeof getLCBadgeHtml === 'function' ? getLCBadgeHtml(name) : ''}` +
        (i < (section.placeIds || section.places).length - 1 ? '<span class="route-arrow">→</span>' : '');
    }).join('')}
        </div>
      </div>
    `;

    if (idx < data.sections.length - 1) {
      html += `<div class="route-connector"><div class="route-connector-arrow">⬇️</div></div>`;
    }
  });

  if (data.tips && data.tips.length > 0) {
    html += `<div style="margin-top:16px;">`;
    data.tips.forEach(tip => {
      html += `<div class="route-tip">
        <span class="route-tip-icon">💡</span>
        <span class="route-tip-text">${tip}</span>
      </div>`;
    });
    html += `</div>`;
  }

  html += `</div>`;
  container.innerHTML = html;

  if (typeof WeatherService !== 'undefined' && typeof WeatherService.refreshAllInlineWidgets === 'function') {
    WeatherService.refreshAllInlineWidgets();
  }
}

function editRoute() {
  const container = document.getElementById('routeContent');
  const currentDay = AppState.route.day;

  let data = ROUTES[currentDay];
  const customRouteJson = localStorage.getItem('it_route_' + currentDay.replace(/\s+/g, ''));
  if (customRouteJson) {
    try { data = JSON.parse(customRouteJson); } catch (e) { }
  }

  if (!data) return;

  let textContent = '';
  data.sections.forEach(sec => {
    textContent += `[${sec.title}]\n`;
    const placesList = sec.placeIds || sec.places || [];
    const placeNames = placesList.map(item => {
      if (sec.placeIds && typeof MASTER_PLACES !== 'undefined' && MASTER_PLACES[item]) return MASTER_PLACES[item].name;
      return item;
    });
    textContent += placeNames.join(' -> ') + '\n\n';
  });

  container.innerHTML = `
    <div class="route-container">
      <div class="schedule-editor-area" style="border-radius: 8px; border-top: none;">
        <div style="font-size:12px;color:var(--teal);margin-bottom:8px;font-weight:700;">
          동선을 자유롭게 편집하세요.<br>
          <span style="color:var(--muted);font-weight:400;font-size:11px;">형식: [1단계: 제목]<br>장소1 -> 장소2 -> 장소3</span>
        </div>
        <textarea id="routeEditor" class="schedule-textarea" rows="12">${esc(textContent.trim())}</textarea>
        <div class="schedule-editor-actions">
          <button class="btn-cancel" onclick="UI.renderRoute(ROUTES)">취소</button>
          <button class="btn-save" style="background:var(--teal);color:#000;" onclick="UI.saveRoute()">저장</button>
        </div>
      </div>
    </div>
  `;
}

function saveRoute() {
  const textarea = document.getElementById('routeEditor');
  if (!textarea) return;

  const currentDay = AppState.route.day;
  const originalData = ROUTES[currentDay];

  const text = textarea.value;
  const lines = text.split('\n').filter(l => l.trim() !== '');

  const newSections = [];
  let currentSection = null;

  lines.forEach(line => {
    const t = line.trim();
    if (t.startsWith('[') && t.endsWith(']')) {
      if (currentSection) newSections.push(currentSection);
      currentSection = {
        icon: '📍',
        title: t.substring(1, t.length - 1),
        time: '',
        places: [],
        highlights: []
      };
    } else {
      if (!currentSection) {
        currentSection = { icon: '📍', title: '사용자 커스텀 단계', time: '', places: [], highlights: [] };
      }
      const pArr = t.split(/->|,/).map(x => x.trim()).filter(Boolean);
      currentSection.places.push(...pArr);
    }
  });
  if (currentSection) newSections.push(currentSection);

  const newData = Object.assign({}, originalData, { sections: newSections });
  localStorage.setItem('it_route_' + currentDay.replace(/\s+/g, ''), JSON.stringify(newData));

  showToast('✅ 동선이 저장되었습니다.');
  renderRoute(ROUTES);
}

function openPlaceEditor(defaultType) {
  const modal = document.getElementById('placeEditorModal');
  if (modal) {
    buildPlaceEditorDayOptions();
    document.getElementById('peName').value = '';
    document.getElementById('peType').value = defaultType === 'landmark' ? 'landmark' : 'restaurant';
    const activeDay = AppState.filters[AppState.tab]?.day;
    const peDayEl = document.getElementById('peDay');
    if (peDayEl && activeDay && activeDay !== 'all') peDayEl.value = activeDay;
    document.getElementById('peRating').value = '';
    document.getElementById('pePrice').value = '';
    document.getElementById('peHours').value = '';
    document.getElementById('peAddress').value = '';
    document.getElementById('peDesc').value = '';
    document.getElementById('peUrl').value = '';
    modal.classList.add('open');
  }
}

function closePlaceEditor() {
  const modal = document.getElementById('placeEditorModal');
  if (modal) modal.classList.remove('open');
}

async function fetchGoogleMapsData() {
  const urlEl = document.getElementById('peUrl');
  if (!urlEl || !urlEl.value) {
    showToast('⚠️ 구글 지도 URL을 입력해주세요.');
    return;
  }

  const url = urlEl.value.trim();
  try {
    showToast('⏳ URL 정보 분석 중...');
    let targetUrl = url;

    if (url.includes('goo.gl') || url.includes('maps.app.goo.gl')) {
      try {
        const unshortenRes = await fetch('https://unshorten.me/json/' + url);
        if (unshortenRes.ok) {
          const unshortenData = await unshortenRes.json();
          if (unshortenData.resolved_url) targetUrl = unshortenData.resolved_url;
        }
      } catch (e) { console.warn('Unshorten failed', e); }
    }

    let decoded = '';
    try { decoded = decodeURIComponent(targetUrl); } catch (e) { decoded = targetUrl; }

    const placeMatch = decoded.match(/\/place\/([^\/]+)/);
    let extractedName = '';
    if (placeMatch) {
      extractedName = placeMatch[1].replace(/\+/g, ' ');
      try { extractedName = decodeURIComponent(extractedName); } catch (e) { }
    }

    let success = false;
    try {
      const proxyUrl = 'https://corsproxy.io/?' + encodeURIComponent(targetUrl);
      const response = await fetch(proxyUrl);
      if (response.ok) {
        const htmlText = await response.text();
        const titleMatch = htmlText.match(/<meta[^>]*property="og:title"[^>]*content="([^"]+)"/i);
        const descMatch = htmlText.match(/<meta[^>]*property="og:description"[^>]*content="([^"]+)"/i);

        let gTitle = titleMatch ? titleMatch[1] : '';
        let gDesc = descMatch ? descMatch[1] : '';
        gTitle = gTitle.replace('· Google Maps', '').replace('- Google Maps', '').trim();

        if (gTitle && gTitle !== 'Google Maps') {
          document.getElementById('peName').value = gTitle;
          success = true;
        }

        if (gDesc) {
          const parts = gDesc.split('·').map(s => s.trim());
          const starsStr = parts.find(p => p.includes('★'));
          if (starsStr) {
            const starCount = (starsStr.match(/★/g) || []).length;
            if (starCount > 0) document.getElementById('peRating').value = starCount + '.0';
          }
          const addressCand = parts.find(p => p.includes(',') || (p.match(/[0-9]/) && !p.includes('리뷰')));
          if (addressCand) document.getElementById('peAddress').value = addressCand;
        }
      }
    } catch (e) {
      console.warn('Scraping proxy failed or blocked by Google Maps CORS.');
    }

    if (!success && extractedName && !extractedName.includes('http')) {
      document.getElementById('peName').value = extractedName;
      showToast('✨ 장소 이름 추출 성공!');
      return;
    }

    if (success) {
      showToast('✨ 성공적으로 분석되었습니다!');
    } else {
      throw new Error('All parsing attempts failed');
    }
  } catch (error) {
    console.error('Map scrape error', error);
    showToast('⚠️ 구글 차단으로 자동 파싱 실패. 직접 입력해주세요.');
  }
}

function saveCustomPlace() {
  const name = document.getElementById('peName').value.trim();
  if (!name) { alert('장소 이름을 입력해주세요!'); return; }

  const place = {
    name: name,
    type: document.getElementById('peType').value,
    rating: parseFloat(document.getElementById('peRating').value) || 4.5,
    price: document.getElementById('pePrice').value || '€',
    hours: document.getElementById('peHours').value || '운영시간 확인',
    address: document.getElementById('peAddress').value || 'Italia',
    description: document.getElementById('peDesc').value || '',
    days: [document.getElementById('peDay').value],
    searchName: name
  };

  let customPlaces = [];
  try {
    const customPlacesJson = localStorage.getItem('it_custom_places');
    if (customPlacesJson) customPlaces = JSON.parse(customPlacesJson);
  } catch (e) { }

  customPlaces.push(place);
  localStorage.setItem('it_custom_places', JSON.stringify(customPlaces));

  PLACES.push(place);
  if (typeof DataService !== 'undefined') {
    DataService.initializeIdSystem();
    DataService.buildMasterData();
    DataService.buildAppData();
  }

  closePlaceEditor();
  showToast('✅ 새로운 장소가 추가되었습니다!');

  if (LANDMARK_TYPES.includes(place.type)) {
    renderLandmark();
  } else {
    renderFood();
  }
}

function renderSaved() {
  const saved = PLACES.filter(p => AppState.saved.has(p.name));
  const container = document.getElementById('savedList');
  if (!container) return;
  container.innerHTML = '';

  if (saved.length === 0) {
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';
    emptyState.innerHTML = '<div class="icon">⭐</div>저장된 장소가 없어요<br>맛집/관광지 탭에서 ☆를 눌러 저장하세요!';
    container.appendChild(emptyState);
    return;
  }

  saved.forEach((p, i) => {
    const card = PlaceCard.create(p, i, { isSavedList: true });
    container.appendChild(card);
  });
}

function renderNearbyList(places, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';

  places.forEach((p, i) => {
    const distDisplay = p.distance >= 1000 ? (p.distance / 1000).toFixed(1) + 'km' : Math.round(p.distance) + 'm';
    const card = PlaceCard.create(p, i, {
      rankText: distDisplay,
      rankStyle: 'place-rank-dist',
      simpleActions: true,
      showDescription: false
    });
    container.appendChild(card);
  });
}

function openModal(idx) { Modal.open(idx); }
function showModal(p) { Modal.show(p); }
function closeModal() { Modal.close(); }

function openGuide(placeName) {
  const guide = typeof PLACE_GUIDES !== 'undefined' && PLACE_GUIDES[placeName]
    ? PLACE_GUIDES[placeName]
    : { emoji: '📍', subtitle: placeName, history: null, photoSpots: [], visitTips: null, nearbyFood: [] };

  document.getElementById('guideEmoji').textContent = guide.emoji || '📍';
  document.getElementById('guideTitle').innerHTML = esc(placeName) + (typeof getLCBadgeHtml === 'function' ? getLCBadgeHtml(placeName) : '');
  document.getElementById('guideSubtitle').textContent = guide.subtitle || '';

  let html = '';
  if (!guide.history && (!guide.photoSpots || guide.photoSpots.length === 0) && !guide.visitTips && (!guide.nearbyFood || guide.nearbyFood.length === 0)) {
    html = `<div class="guide-no-data"><div class="guide-no-data-icon">📝</div><p>이 장소의 상세 해설이 아직 준비 중이에요.</p><p style="margin-top:8px;font-size:11px;color:var(--muted)">곧 업데이트될 예정입니다!</p></div>`;
    const placeData = PLACES.find(p => p.name === placeName);
    if (placeData) {
      html += `<div class="guide-section"><div class="guide-section-title"><span class="guide-section-icon">ℹ️</span>기본 정보</div><div class="guide-tips-grid"><div class="guide-tip-box"><div class="guide-tip-label">평점</div><div class="guide-tip-value">★ ${placeData.rating}</div></div><div class="guide-tip-box"><div class="guide-tip-label">가격대</div><div class="guide-tip-value">${esc(placeData.price)}</div></div><div class="guide-tip-box"><div class="guide-tip-label">운영시간</div><div class="guide-tip-value">${esc(placeData.hours)}</div></div><div class="guide-tip-box"><div class="guide-tip-label">유형</div><div class="guide-tip-value">${TYPE_LABELS[placeData.type] || placeData.type}</div></div></div><div class="guide-tip-note">📍 ${esc(placeData.address)}</div>${placeData.description ? `<div style="margin-top:12px;font-size:13px;color:var(--text);line-height:1.6">${esc(placeData.description)}</div>` : ''}</div>`;
    }
  } else {
    if (guide.history) html += `<div class="guide-section"><div class="guide-section-title"><span class="guide-section-icon">📜</span>역사적 배경</div><div class="guide-history">${guide.history}</div></div>`;
    if (guide.photoSpots && guide.photoSpots.length > 0) html += `<div class="guide-section"><div class="guide-section-title"><span class="guide-section-icon">📸</span>포토스팟 / 촬영 팁</div><div class="guide-photo-list">${guide.photoSpots.map(spot => `<div class="guide-photo-item"><span class="guide-photo-icon">📷</span><span>${esc(spot)}</span></div>`).join('')}</div></div>`;
    if (guide.visitTips) html += `<div class="guide-section"><div class="guide-section-title"><span class="guide-section-icon">💡</span>방문 팁</div><div class="guide-tips-grid"><div class="guide-tip-box"><div class="guide-tip-label">운영시간</div><div class="guide-tip-value">${esc(guide.visitTips.hours || '-')}</div></div><div class="guide-tip-box"><div class="guide-tip-label">입장료</div><div class="guide-tip-value">${esc(guide.visitTips.fee || '-')}</div></div><div class="guide-tip-box"><div class="guide-tip-label">소요시간</div><div class="guide-tip-value">${esc(guide.visitTips.duration || '-')}</div></div>${guide.visitTips.tips ? `<div class="guide-tip-note">💡 ${esc(guide.visitTips.tips)}</div>` : ''}</div></div>`;
    if (guide.nearbyFood && guide.nearbyFood.length > 0) {
      html += `<div class="guide-section"><div class="guide-section-title"><span class="guide-section-icon">🍽️</span>주변 맛집</div><div class="guide-food-list">${guide.nearbyFood.map(foodName => {
        const foodPlace = PLACES.find(p => p.name === foodName);
        return foodPlace
          ? `<div class="guide-food-item" data-food="${esc(foodName)}" onclick="closeGuide();const fn=this.dataset.food;setTimeout(()=>Modal.show(PLACES.find(p=>p.name===fn)),300)"><span class="guide-food-name">${esc(foodName)}</span><div class="guide-food-meta"><span class="guide-food-rating">★ ${foodPlace.rating}</span><span class="guide-food-price">${esc(foodPlace.price)}</span><span class="guide-food-arrow">→</span></div></div>`
          : `<div class="guide-food-item"><span class="guide-food-name">${esc(foodName)}</span><div class="guide-food-meta"><span class="guide-food-arrow">→</span></div></div>`;
      }).join('')}</div></div>`;
    }
  }
  document.getElementById('guideContent').innerHTML = html;

  if (DataService.hasNearbyFoods(placeName)) {
    document.getElementById('guideContent').innerHTML += `<div style="margin-top:16px;padding:0 16px;"><button class="guide-btn" data-place="${esc(placeName)}" style="width:100%;background:rgba(46,196,160,.15);border:1px solid rgba(46,196,160,.3);color:var(--teal);padding:12px;font-size:13px;" onclick="goToNearbyFood(this.dataset.place)">🍽️ 근처 맛집 보기</button></div>`;
  }

  const placeData = PLACES.find(p => p.name === placeName);
  if (placeData) {
    const qAttr = esc(placeData.searchName || placeData.name);
    const pAttr = esc(placeData.name);
    const saveAttr = esc(placeName);
    document.getElementById('guideContent').innerHTML += `<div class="guide-actions"><button class="guide-btn guide-btn-map" data-query="${qAttr}" onclick="openMap(this.dataset.query)">📍 지도</button><button class="guide-btn guide-btn-dir" data-place="${pAttr}" onclick="openDirections(this.dataset.place)">🏃 가는길</button><button class="guide-btn guide-btn-search" data-query="${qAttr}" onclick="openSearch(this.dataset.query)">🔍 검색</button><button class="guide-btn guide-btn-review" data-query="${qAttr}" onclick="openReview(this.dataset.query)">⭐ 리뷰</button><button class="guide-btn guide-btn-kr" data-query="${qAttr}" onclick="openKrReview(this.dataset.query)">🇰🇷</button><button class="guide-btn guide-btn-save ${AppState.saved.has(placeName) ? 'saved' : ''}" data-place="${saveAttr}" onclick="toggleSaveFromGuide(this.dataset.place)">${AppState.saved.has(placeName) ? '★' : '☆'}</button></div>`;
  }
  document.getElementById('guideModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeGuide() { Modal.closeGuide(); }
function openTagPopup(landmarkName) { Modal.openTagPopup(landmarkName); }
function closeTagPopup() { Modal.closeTagPopup(); }

function updateModalSaveBtn(name) {
  const btn = document.querySelector('.modal-actions .btn-save');
  if (btn) {
    btn.classList.toggle('saved', AppState.saved.has(name));
    btn.innerHTML = AppState.saved.has(name) ? '★' : '☆';
  }
}

function toggleSaveFromGuide(name) {
  toggleSave(name);
  const btn = document.querySelector('.guide-btn-save');
  if (btn) {
    btn.classList.toggle('saved', AppState.saved.has(name));
    btn.innerHTML = AppState.saved.has(name) ? '★ 저장됨' : '☆ 저장하기';
  }
}

function toggleDay(el) {
  const body = el.nextElementSibling;
  const wasOpen = el.classList.contains('open');
  el.classList.toggle('open');
  if (body) {
    body.classList.toggle('open');
    if (wasOpen && body.querySelector('.schedule-editor-area')) {
      const cardFull = el.closest('.day-card-full');
      const dayKey = cardFull?.dataset.day;
      const dayData = dayKey && typeof APP_DATA !== 'undefined'
        ? APP_DATA.itinerary.find(d => d.day === dayKey)
        : null;
      if (dayData) body.innerHTML = renderScheduleBodyHtml(dayData);
    }
  }
}

function handlePlaceListClick(e) {
  const target = e.target;
  const actionEl = target.closest('[data-action]');
  if (actionEl) {
    e.stopPropagation();
    const action = actionEl.dataset.action;
    const payload = actionEl.dataset.payload;

    if (action === 'map') openMap(payload);
    else if (action === 'dir') openDirections(payload);
    else if (action === 'search') openSearch(payload);
    else if (action === 'review') openReview(payload);
    else if (action === 'kr') openKrReview(payload);
    else if (action === 'save') {
      toggleSave(payload);
      if (target.closest('#savedList')) renderSaved();
    } else if (action === 'landmark-tag') openTagPopup(payload);
    return;
  }

  const card = target.closest('.place-card');
  if (card) {
    const placeName = card.dataset.name;
    if (placeName) {
      const idx = PLACES.findIndex(p => p.name === placeName);
      if (idx !== -1) openModal(idx);
    }
  }
}

function setupEventDelegation() {
  ['placeList', 'landmarkList', 'savedList'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', handlePlaceListClick);
  });
}

function openLandmarkMap() {
  const country = (typeof APP_CONFIG !== 'undefined' && APP_CONFIG.country) ? APP_CONFIG.country : 'Italy';
  window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(AppState.ui.tagPopupLandmark + ' ' + country)}`, '_blank');
  closeTagPopup();
}

function openLandmarkGuide() {
  closeTagPopup();
  if (typeof PLACE_GUIDES !== 'undefined' && PLACE_GUIDES[AppState.ui.tagPopupLandmark]) {
    openGuide(AppState.ui.tagPopupLandmark);
  } else {
    showToast('ℹ️ 장소 정보 준비 중');
  }
}

function renderSkeleton(containerId, count = 5) {
  Skeleton.render(containerId, count);
}

// ── 체크리스트 렌더링 (일정별 자동 그룹화) ──
let openChecklistGuideName = null;
const CHECKLIST_DAY_STATE_KEY = 'it_checklist_open_days';

function getChecklistDayState() {
  try {
    const saved = JSON.parse(localStorage.getItem(CHECKLIST_DAY_STATE_KEY));
    return saved && typeof saved === 'object' ? saved : {};
  } catch (e) {
    return {};
  }
}

function isChecklistDayOpen(dayIndex) {
  const state = getChecklistDayState();
  return Object.prototype.hasOwnProperty.call(state, dayIndex) ? Boolean(state[dayIndex]) : dayIndex === 0;
}

function renderChecklist() {
  const container = document.getElementById('checklistContainer');
  if (!container) return;

  let visitedPlaces = [];
  try {
    visitedPlaces = JSON.parse(localStorage.getItem('it_visited_places')) || [];
  } catch (e) {
    visitedPlaces = [];
  }

  const guidesMap = typeof AUDIO_GUIDES !== 'undefined' ? AUDIO_GUIDES : {};
  const fieldSequencesMap = typeof FIELD_SEQUENCES !== 'undefined' ? FIELD_SEQUENCES : {};
  const rates = [0.9, 1.0, 1.2, 1.5];
  const fieldProgressKey = 'it_field_sequence_progress_v1';
  const getFieldProgress = placeName => {
    try {
      const saved = JSON.parse(localStorage.getItem(fieldProgressKey));
      return saved && Array.isArray(saved[placeName]) ? saved[placeName] : [];
    } catch (e) {
      return [];
    }
  };

  const buildSection = (title, places, dayIndex) => {
    if (places.length === 0) return '';
    const isOpen = isChecklistDayOpen(dayIndex);
    let sectionHtml = `<section class="checklist-day-section ${isOpen ? 'open' : ''}" data-day-index="${dayIndex}">`;
    sectionHtml += `<button type="button" class="checklist-day-header" onclick="UI.toggleChecklistDay(${dayIndex})" aria-expanded="${isOpen}">`;
    sectionHtml += `<span class="checklist-day-title">📍 ${esc(title)}</span>`;
    sectionHtml += `<span class="checklist-day-chevron" aria-hidden="true">▼</span>`;
    sectionHtml += `</button>`;
    sectionHtml += `<div class="checklist-day-body"><div class="checklist-day-places">`;

    places.forEach(p => {
      const isChecked = visitedPlaces.includes(p.name);
      const searchName = p.searchName || p.name;
      const guide = guidesMap[p.name] || null;
      const fieldSequence = fieldSequencesMap[p.name] || [];
      const hasFieldSequence = fieldSequence.length > 0;
      const fieldProgress = getFieldProgress(p.name);
      const hasGuide = Boolean(guide && Array.isArray(guide.paragraphs) && guide.paragraphs.length > 0);
      const isArtwork = p.type === 'artwork';
      const isExpandable = hasGuide || hasFieldSequence || isArtwork;
      const isExpanded = isExpandable && openChecklistGuideName === p.name;
      const displayLabel = guide?.displayTitle || p.name;
      const subLabel = hasGuide && guide.subtitle
        ? guide.subtitle
        : (isArtwork ? [p.rating, p.hours].filter(Boolean).join(' · ') : '');

      sectionHtml += `
        <div class="checklist-card ${isChecked ? 'checked' : ''} ${isExpanded ? 'expanded' : ''}" data-place="${esc(p.name)}">
          <div class="checklist-row">
            <label class="checklist-check-wrap" onclick="event.stopPropagation()">
              <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="UI.toggleChecklist(this.closest('.checklist-card').dataset.place)" style="accent-color:var(--teal); width:18px; height:18px; cursor:pointer;">
            </label>
            <div class="checklist-title-btn ${isExpandable ? 'has-guide' : ''}" onclick="${isExpandable ? "UI.toggleChecklistGuide(this.closest('.checklist-card').dataset.place)" : "UI.toggleChecklist(this.closest('.checklist-card').dataset.place)"}">
              <div class="checklist-title-main">
                <span class="checklist-place-name">${esc(displayLabel)}</span>
                ${hasGuide ? '<span class="checklist-audio-badge">🎧 오디오</span>' : (isArtwork ? '<span class="checklist-audio-badge checklist-audio-pending">🎧 오디오 준비중</span>' : '')}
              </div>
              ${subLabel ? `<div class="checklist-place-sub">${esc(subLabel)}</div>` : ''}
            </div>
            ${isExpandable ? `<span class="checklist-chevron" onclick="UI.toggleChecklistGuide(this.closest('.checklist-card').dataset.place)">▼</span>` : ''}
            <button type="button" data-query="${esc(searchName)}" onclick="event.stopPropagation(); openMap(this.dataset.query)" class="checklist-map-btn">
              📍 지도
            </button>
          </div>
          ${isExpandable ? `
            <div class="checklist-guide-panel ${isExpanded ? 'open' : ''}">
              ${hasFieldSequence ? `
                <div class="field-sequence-panel">
                  <div class="field-sequence-heading"><span>👣 현장 관람 순서</span><span>${fieldProgress.length}/${fieldSequence.length}</span></div>
                  <div class="field-sequence-list">
                    ${fieldSequence.map((step, stepIndex) => `
                      <label class="field-sequence-item ${fieldProgress.includes(stepIndex) ? 'completed' : ''}" data-field-step="${stepIndex}" onclick="event.stopPropagation()">
                        <input type="checkbox" ${fieldProgress.includes(stepIndex) ? 'checked' : ''} onchange="UI.toggleFieldSequence('${p.name.replace(/'/g, "\\'")}', ${stepIndex})">
                        <span class="field-sequence-number">${stepIndex + 1}</span>
                        <span class="field-sequence-copy"><strong>${esc(step.title)}</strong><small>${esc(step.instruction)}</small></span>
                        ${hasGuide && typeof step.audioPara === 'number' ? `<button type="button" class="field-sequence-audio" onclick="event.stopPropagation(); AudioGuideController.play('${p.name.replace(/'/g, "\\'")}', ${step.audioPara})">▶</button>` : ''}
                      </label>
                    `).join('')}
                  </div>
                </div>
              ` : ''}
              ${hasGuide ? `
                <div class="checklist-audio-bar">
                  <div class="checklist-audio-actions">
                    <button class="checklist-play-btn" onclick="AudioGuideController.togglePlayPause(this.closest('.checklist-card').dataset.place)">▶ 오디오 재생</button>
                    <button class="checklist-skip-btn" onclick="AudioGuideController.seekBy(-15, this.closest('.checklist-card').dataset.place)" title="15초 뒤로">↺15s</button>
                    <button class="checklist-skip-btn" onclick="AudioGuideController.seekBy(15, this.closest('.checklist-card').dataset.place)" title="15초 앞으로">15s↻</button>
                    <button class="checklist-stop-btn" onclick="AudioGuideController.stop(this.closest('.checklist-card').dataset.place)" disabled>⏹ 초기화</button>
                    <span class="checklist-audio-progress">총 ${guide.paragraphs.length}문단</span>
                  </div>
                  ${guide.audioSrc ? `
                    <div class="checklist-seek-wrap">
                      <input type="range" class="checklist-audio-seek" min="0" max="${Math.ceil(guide.duration || 100)}" value="0" step="1" aria-label="재생 위치 이동" oninput="this.style.setProperty('--seek-pct', (this.max > 0 ? (this.value / this.max * 100).toFixed(1) : 0) + '%')" onchange="AudioGuideController.seekTo(this.value, this.closest('.checklist-card').dataset.place)">
                    </div>
                  ` : ''}
                  <div class="checklist-rate-group">
                    ${rates.map(r => `<button class="checklist-rate-btn" data-rate="${r}" onclick="AudioGuideController.setRate(${r})">${r}x</button>`).join('')}
                  </div>
                </div>
                <div class="checklist-guide-body">
                  <div class="checklist-guide-header">
                    <div class="checklist-guide-title">${esc(guide.title || p.name)}</div>
                    ${guide.subtitle ? `<div class="checklist-guide-subtitle">${esc(guide.subtitle)}</div>` : ''}
                  </div>
                  <div class="checklist-guide-paragraphs">
                    ${guide.paragraphs.map((para, idx) => `
                      <p class="audio-para" data-idx="${idx}" onclick="AudioGuideController.play(this.closest('.checklist-card').dataset.place, ${idx})">${esc(para)}</p>
                    `).join('')}
                  </div>
                </div>
              ` : `
                <div class="checklist-guide-body">
                  <div class="checklist-guide-header">
                    <div class="checklist-guide-title">${esc(p.name)}</div>
                    ${subLabel ? `<div class="checklist-guide-subtitle">${esc(subLabel)}</div>` : ''}
                  </div>
                  ${p.description ? `<p class="checklist-artwork-desc">${esc(p.description)}</p>` : ''}
                  <div class="checklist-artwork-pending-note">🎧 오디오북 원고·MP3 연결 대기 중입니다. 원고를 등록하면 이 화면에서 작품별 오디오북을 바로 재생할 수 있습니다.</div>
                </div>
              `}
            </div>
          ` : ''}
        </div>
      `;
    });

    sectionHtml += `</div></div></section>`;
    return sectionHtml;
  };

  let html = '';
  ITINERARY.forEach((d, dayIndex) => {
    const dayLandmarks = PLACES.filter(p => (LANDMARK_TYPES.includes(p.type) || (p.checklist && p.type !== 'artwork')) && p.days && p.days.includes(d.day));
    html += buildSection(`${d.day} (${d.date}) — ${d.title}`, dayLandmarks, dayIndex);
  });

  if (typeof CHECKLIST_COLLECTIONS !== 'undefined' && Array.isArray(CHECKLIST_COLLECTIONS)) {
    CHECKLIST_COLLECTIONS.forEach((col, colIdx) => {
      const colPlaces = PLACES.filter(p => p.checklist && p.days && p.days.includes(col.key));
      html += buildSection(`${col.key} (${col.date}) — ${col.title}`, colPlaces, ITINERARY.length + colIdx);
    });
  }

  if (!html) {
    html = '<div class="empty-state"><div class="icon">📋</div>등록된 관광지 체크리스트가 없어요</div>';
  }
  container.innerHTML = html;

  if (typeof AudioGuideController !== 'undefined' && typeof AudioGuideController.syncUI === 'function') {
    AudioGuideController.syncUI();
  }
}

function toggleChecklistDay(dayIndex) {
  const section = document.querySelector(`.checklist-day-section[data-day-index="${dayIndex}"]`);
  const nextOpen = !isChecklistDayOpen(dayIndex);
  const state = getChecklistDayState();
  state[dayIndex] = nextOpen;

  try { localStorage.setItem(CHECKLIST_DAY_STATE_KEY, JSON.stringify(state)); } catch (e) { }

  if (section) {
    section.classList.toggle('open', nextOpen);
    const header = section.querySelector('.checklist-day-header');
    if (header) header.setAttribute('aria-expanded', String(nextOpen));
  }
}

function toggleFieldSequence(placeName, stepIndex) {
  const fieldSequence = (typeof FIELD_SEQUENCES !== 'undefined' && FIELD_SEQUENCES[placeName]) || [];
  if (!fieldSequence[stepIndex]) return;
  let progress = {};
  try { progress = JSON.parse(localStorage.getItem('it_field_sequence_progress_v1')) || {}; } catch (e) { }
  const current = Array.isArray(progress[placeName]) ? progress[placeName] : [];
  progress[placeName] = current.includes(stepIndex)
    ? current.filter(index => index !== stepIndex)
    : [...current, stepIndex].sort((a, b) => a - b);
  try { localStorage.setItem('it_field_sequence_progress_v1', JSON.stringify(progress)); } catch (e) { }
  const card = Array.from(document.querySelectorAll('.checklist-card[data-place]')).find(el => el.dataset.place === placeName);
  const item = card?.querySelector(`[data-field-step="${stepIndex}"]`);
  if (item) {
    const completed = progress[placeName].includes(stepIndex);
    item.classList.toggle('completed', completed);
    const checkbox = item.querySelector('input');
    if (checkbox) checkbox.checked = completed;
  }
  const sequence = card?.querySelector('.field-sequence-panel');
  const count = sequence?.querySelector('.field-sequence-heading span:last-child');
  if (count) count.textContent = `${progress[placeName].length}/${fieldSequence.length}`;
}

function toggleChecklistGuide(name) {
  if (!name) return;
  const nextOpen = openChecklistGuideName === name ? null : name;
  openChecklistGuideName = nextOpen;

  document.querySelectorAll('.checklist-card[data-place]').forEach(card => {
    const isTarget = card.dataset.place === nextOpen;
    card.classList.toggle('expanded', isTarget);
    const panel = card.querySelector('.checklist-guide-panel');
    if (panel) panel.classList.toggle('open', isTarget);
  });

  if (typeof AudioGuideController !== 'undefined' && typeof AudioGuideController.syncUI === 'function') {
    AudioGuideController.syncUI();
  }
}

function openChecklistGuideByName(name) {
  if (!name) return;
  openChecklistGuideName = name;
  if (typeof AppState !== 'undefined' && AppState.tab !== 'checklist' && typeof switchTab === 'function') {
    switchTab('checklist');
  } else {
    document.querySelectorAll('.checklist-card[data-place]').forEach(card => {
      const isTarget = card.dataset.place === name;
      card.classList.toggle('expanded', isTarget);
      const panel = card.querySelector('.checklist-guide-panel');
      if (panel) panel.classList.toggle('open', isTarget);
    });
    if (typeof AudioGuideController !== 'undefined' && typeof AudioGuideController.syncUI === 'function') {
      AudioGuideController.syncUI();
    }
  }
  const targetCardNow = Array.from(document.querySelectorAll('.checklist-card[data-place]')).find(el => el.dataset.place === name);
  const parentSection = targetCardNow?.closest('.checklist-day-section');
  if (parentSection && !parentSection.classList.contains('open')) {
    const dayIdx = Number(parentSection.dataset.dayIndex);
    parentSection.classList.add('open');
    const header = parentSection.querySelector('.checklist-day-header');
    if (header) header.setAttribute('aria-expanded', 'true');
    if (!Number.isNaN(dayIdx)) {
      const state = getChecklistDayState();
      state[dayIdx] = true;
      try { localStorage.setItem(CHECKLIST_DAY_STATE_KEY, JSON.stringify(state)); } catch (e) { }
    }
  }
  setTimeout(() => {
    const targetCard = Array.from(document.querySelectorAll('.checklist-card[data-place]')).find(el => el.dataset.place === name);
    if (targetCard) targetCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 60);
}

function toggleChecklist(name) {
  let visitedPlaces = [];
  try {
    visitedPlaces = JSON.parse(localStorage.getItem('it_visited_places')) || [];
  } catch (e) {
    visitedPlaces = [];
  }

  const index = visitedPlaces.indexOf(name);
  let isChecked = false;
  if (index > -1) {
    visitedPlaces.splice(index, 1);
    showToast(`➖ ${name} 방문 취소`);
  } else {
    visitedPlaces.push(name);
    isChecked = true;
    showToast(`✅ ${name} 방문 완료!`);
  }

  localStorage.setItem('it_visited_places', JSON.stringify(visitedPlaces));

  const card = Array.from(document.querySelectorAll('.checklist-card[data-place]')).find(el => el.dataset.place === name);
  if (card) {
    card.classList.toggle('checked', isChecked);
    const checkbox = card.querySelector('input[type="checkbox"]');
    if (checkbox) checkbox.checked = isChecked;
  } else {
    renderChecklist();
  }
}

// ── 지역 폴더 서브탭 전환 공통 헬퍼 ──
function switchRegionSubTab(pageId, subTabsId, idPrefix, storageKey, subTabKey) {
  const page = document.getElementById(pageId);
  if (!page) return;
  const targetId = idPrefix + subTabKey;
  const targetEl = document.getElementById(targetId);
  if (!targetEl) return;

  page.querySelectorAll(`#${subTabsId} .sub-tab`).forEach(btn => {
    btn.classList.toggle('active', btn.dataset.subtab === subTabKey);
  });
  page.querySelectorAll('.sub-page').forEach(sp => {
    sp.classList.toggle('active', sp.id === targetId);
  });
  const contentEl = page.closest('.content');
  if (contentEl) contentEl.scrollTop = 0;
  page.scrollTop = 0;
  try { localStorage.setItem(storageKey, subTabKey); } catch (e) { }
}

// ── 토스카나 서브탭 전환 ──
function switchTuscanySubTab(subTabKey) {
  switchRegionSubTab('page-tuscany', 'tuscanySubTabs', 'tuscany-', 'it_tuscany_subtab', subTabKey);
}

// ── 시에나 서브탭 전환 ──
function switchSienaSubTab(subTabKey) {
  switchRegionSubTab('page-siena', 'sienaSubTabs', 'siena-', 'it_siena_subtab', subTabKey);
}

const UI = {
  esc,
  showToast: Toast.show,
  buildDayPills,
  buildCatFilter,
  buildLandmarkDayFilter,
  buildLandmarkCatFilter,
  buildRouteDaySelector,
  renderFood,
  renderLandmark,
  renderSchedule,
  renderRoute,
  renderSaved,
  renderNearbyList,
  openModal,
  showModal,
  closeModal,
  openGuide,
  closeGuide,
  closeTagPopup,
  setupEventDelegation,
  renderSkeleton,
  editDaySchedule,
  saveDaySchedule,
  editRoute,
  saveRoute,
  openPlaceEditor,
  closePlaceEditor,
  fetchGoogleMapsData,
  saveCustomPlace,
  renderChecklist,
  toggleChecklist,
  toggleChecklistDay,
  toggleFieldSequence,
  toggleChecklistGuide,
  openChecklistGuideByName,
  switchTuscanySubTab,
  switchSienaSubTab
};
