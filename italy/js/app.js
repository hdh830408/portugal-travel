// ═══════════════════════════════════════════════════════════════════════════
// APP LOGIC & STATE MANAGEMENT (Italy Travel Guide)
// ═══════════════════════════════════════════════════════════════════════════

let isAppInitialized = false;

function init() {
  if (isAppInitialized) return;
  isAppInitialized = true;

  DataService.init();

  if (typeof APP_CONFIG !== 'undefined') {
    document.title = `${APP_CONFIG.flag} ${APP_CONFIG.title}`;
    document.getElementById('appTitle').textContent = `${APP_CONFIG.flag} ${APP_CONFIG.title}`;
    document.getElementById('appDates').textContent = `${APP_CONFIG.dates} · ${APP_CONFIG.duration} 여행 가이드`;
  }

  UI.setupEventDelegation();

  UI.renderSkeleton('placeList');
  UI.renderSkeleton('landmarkList');
  UI.renderSkeleton('scheduleList');

  setTimeout(() => {
    UI.buildDayPills();
    UI.buildCatFilter();
    UI.renderFood();
    UI.buildLandmarkDayFilter();
    UI.buildLandmarkCatFilter();
    UI.buildRouteDaySelector();
    UI.renderSchedule();
    if (typeof WeatherService !== 'undefined') WeatherService.init();
  }, 10);

  if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || refreshing) return;
      const isAudioPlaying = typeof AudioGuideController !== 'undefined' && AudioGuideController.getState?.().status === 'playing';
      if (isAudioPlaying) {
        UI.showToast('🔄 새 업데이트가 준비되었습니다. 오디오 정지 후 새로고침하세요.');
        return;
      }
      refreshing = true;
      window.location.reload();
    });
    navigator.serviceWorker.register('../sw.js', { updateViaCache: 'none' }).then(reg => {
      reg.update().catch(() => {});
    }).catch(() => {
      navigator.serviceWorker.getRegistrations().then(regs => {
        regs.forEach(reg => reg.update().catch(() => {}));
      }).catch(() => {});
    });
  }

  setupSubscriptions();
  setupEventListeners();
}

function selectDay(day) { Store.setFoodFilter('day', day); }
function selectCat(cat) { Store.setFoodFilter('cat', cat); }
function onSearch(val) { Store.setFoodFilter('search', val.trim()); }
function selectLandmarkDay(day) { Store.setLandmarkFilter('day', day); }
function selectLandmarkCat(cat) { Store.setLandmarkFilter('cat', cat); }
function switchTab(tab) { Store.setTab(tab); }
function onLandmarkSearch(val) { Store.setLandmarkFilter('search', val.trim()); }
function selectRouteDay(day) { Store.setRouteDay(day); }

function showPlaceFromRoute(idOrName) {
  let placeName = idOrName;
  if (MASTER_PLACES[idOrName]) placeName = MASTER_PLACES[idOrName].name;
  if (PLACE_GUIDES[placeName]) UI.openGuide(placeName);
  else {
    const place = PLACES.find(p => p.name === placeName);
    if (place) UI.showModal(place);
    else UI.openGuide(placeName);
  }
}

function toggleSave(name) { Store.toggleSave(name); }

function openMap(searchNameOrAddr, placeName) {
  const query = searchNameOrAddr || placeName || '';
  window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`, '_blank');
}

function openDirections(placeName) {
  let query = placeName;
  if (typeof PLACE_COORDS !== 'undefined' && PLACE_COORDS[placeName]) {
    query = `${PLACE_COORDS[placeName].lat},${PLACE_COORDS[placeName].lng}`;
  } else {
    const place = PLACES.find(p => p.name === placeName);
    if (place) query = place.searchName || place.name;
  }
  window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`, '_blank');
}

function openSearch(query) { window.open(`https://www.google.com/search?q=${encodeURIComponent(query || '')}`, '_blank'); }
function openReview(query) { window.open(`https://www.google.com/search?q=${encodeURIComponent((query || '') + ' review')}`, '_blank'); }
function openKrReview(query) { window.open(`https://www.google.com/search?q=${encodeURIComponent((query || '') + ' 후기 블로그')}`, '_blank'); }

function goToFood(foodName) {
  Store.setTab('food');
  Store.setFoodFilter('day', 'all');
  Store.setFoodFilter('cat', 'all');
  Store.setFoodFilter('nearbyLandmark', null);
  Store.setFoodFilter('search', foodName);
  document.getElementById('searchInput').value = foodName;
}

function filterByLandmark() {
  const name = AppState.ui.tagPopupLandmark;
  Store.setFoodFilter('nearbyLandmark', name);
  UI.closeTagPopup();
}

function clearLandmarkFilter() {
  Store.setFoodFilter('nearbyLandmark', null);
}

function goToNearbyFood(landmarkName) {
  UI.closeGuide();
  UI.closeModal();
  Store.setTab('food');
  Store.setFoodFilter('nearbyLandmark', landmarkName);
}

function findMyLocation() {
  if (!navigator.geolocation) { UI.showToast('❌ 위치 정보를 지원하지 않는 브라우저입니다.'); return; }
  UI.showToast('📍 위치를 찾는 중...');
  navigator.geolocation.getCurrentPosition(
    (pos) => showNearbyPlacesFromUser(pos.coords.latitude, pos.coords.longitude),
    (err) => { console.error(err); UI.showToast('❌ 위치 정보를 가져올 수 없습니다.'); },
    { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
  );
}

function showNearbyPlacesFromUser(lat, lng) {
  const isFoodTab = AppState.tab === 'food';
  const targetTypes = isFoodTab ? FOOD_TYPES : LANDMARK_TYPES;
  const containerId = isFoodTab ? 'placeList' : 'landmarkList';

  if (isFoodTab) {
    document.getElementById('searchInput').value = '';
    Store.setFoodFilter('search', '');
    Store.setFoodFilter('day', 'all');
    Store.setFoodFilter('cat', 'all');
  } else {
    document.getElementById('landmarkSearchInput').value = '';
    Store.setLandmarkFilter('search', '');
    Store.setLandmarkFilter('day', 'all');
    Store.setLandmarkFilter('cat', 'all');
  }

  const nearby = [];
  PLACES.forEach(p => {
    if (!targetTypes.includes(p.type)) return;
    const coords = typeof PLACE_COORDS !== 'undefined' ? PLACE_COORDS[p.name] : null;
    if (!coords) return;
    const dist = getDistance(lat, lng, coords.lat, coords.lng);
    if (dist <= 5000) nearby.push({ ...p, distance: dist });
  });

  nearby.sort((a, b) => a.distance - b.distance);
  if (nearby.length === 0) {
    document.getElementById(containerId).innerHTML = '<div class="empty-state"><div class="icon">🔭</div>5km 이내에 장소가 없어요<br><small>이탈리아에 계신가요?</small></div>';
    UI.showToast('❌ 주변 5km 이내 장소 없음');
    return;
  }
  UI.renderNearbyList(nearby, containerId);
  UI.showToast(`📍 내 주변 ${nearby.length}곳 발견!`);
}

function setupSubscriptions() {
  Store.subscribe('tabChange', (tab) => {
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const targetPage = document.getElementById('page-' + tab);
    if (targetPage) targetPage.classList.add('active');
    const contentEl = document.querySelector('.content');
    if (contentEl) contentEl.scrollTop = 0;

    if (tab === 'landmark') UI.renderLandmark();
    if (tab === 'saved') UI.renderSaved();
    if (tab === 'route') UI.renderRoute(ROUTES);
    if (tab === 'schedule') UI.renderSchedule();
    if (tab === 'food') UI.renderFood();
    if (tab === 'dolomiti' && typeof WeatherService !== 'undefined') {
      WeatherService.refreshAllInlineWidgets();
    }
    if (tab === 'tuscany') {
      const savedSub = localStorage.getItem('it_tuscany_subtab') || 'sangimignano';
      UI.switchTuscanySubTab(savedSub);
      if (typeof WeatherService !== 'undefined') WeatherService.refreshAllInlineWidgets();
    }
    if (tab === 'siena') {
      const savedSub = localStorage.getItem('it_siena_subtab') || 'overview';
      UI.switchSienaSubTab(savedSub);
      if (typeof WeatherService !== 'undefined') WeatherService.refreshAllInlineWidgets();
    }
    if (tab === 'checklist') UI.renderChecklist();
  });

  Store.subscribe('foodFilterChange', ({ key, value }) => {
    if (key === 'day') {
      document.querySelectorAll('#dayPills .day-pill').forEach(el =>
        el.classList.toggle('active', el.dataset.day ? el.dataset.day === value : el.textContent.trim() === (value === 'all' ? '전체' : value.replace('DAY ', 'Day')))
      );
    }
    if (key === 'cat') {
      document.querySelectorAll('#catFilter .cat-btn').forEach((el, i) =>
        el.classList.toggle('active', i === ['all', ...FOOD_TYPES].indexOf(value))
      );
    }
    if (key === 'nearbyLandmark') {
      const bar = document.getElementById('landmarkFilterBar');
      const nameEl = document.getElementById('landmarkFilterName');
      if (value) {
        const hasGPS = typeof PLACE_COORDS !== 'undefined' && !!PLACE_COORDS[value];
        const gpsNearby = hasGPS ? DataService.getNearbyFoodsByGPS(value, 600) : [];
        const useGPS = gpsNearby.length > 0;
        const filterText = useGPS ? `${value} (600m 이내)` : `${value} 근처`;

        nameEl.textContent = filterText;
        bar.classList.add('active');

        if (useGPS) UI.showToast(`🍽️ ${value} 600m 이내 ${gpsNearby.length}곳`);
        else {
          const fallbackCount = DataService.getFoodsByLandmark(value).length;
          UI.showToast(`🍽️ ${value} 근처 ${fallbackCount}곳`);
        }
      } else {
        bar.classList.remove('active');
      }
    }
    UI.renderFood();
  });

  Store.subscribe('landmarkFilterChange', ({ key, value }) => {
    if (key === 'day') {
      document.querySelectorAll('#landmarkDayPills .day-pill').forEach(el =>
        el.classList.toggle('active', el.dataset.day ? el.dataset.day === value : el.textContent.trim() === (value === 'all' ? '전체' : value.replace('DAY ', 'Day')))
      );
    }
    if (key === 'cat') {
      document.querySelectorAll('#landmarkCatFilter .cat-btn').forEach((el, i) =>
        el.classList.toggle('active', i === ['all', ...LANDMARK_TYPES].indexOf(value))
      );
    }
    UI.renderLandmark();
  });

  Store.subscribe('saveChange', ({ isSaved }) => {
    UI.renderFood();
    if (AppState.tab === 'saved') UI.renderSaved();
    UI.showToast(isSaved ? '⭐ 저장됨!' : '저장 해제');
  });

  Store.subscribe('routeChange', (day) => {
    document.querySelectorAll('.route-day-btn').forEach(btn => btn.classList.toggle('active', btn.textContent === day));
    UI.renderRoute(ROUTES);
  });
}

function setupEventListeners() {
  document.getElementById('settingsBtn')?.addEventListener('click', toggleSettings);

  document.querySelectorAll('.tab').forEach(el => {
    el.addEventListener('click', () => switchTab(el.dataset.tab));
  });

  document.getElementById('searchInput')?.addEventListener('input', (e) => onSearch(e.target.value));
  document.getElementById('btnFindLocationFood')?.addEventListener('click', findMyLocation);
  document.getElementById('btnClearLandmarkFilter')?.addEventListener('click', clearLandmarkFilter);

  document.getElementById('landmarkSearchInput')?.addEventListener('input', (e) => onLandmarkSearch(e.target.value));
  document.getElementById('btnFindLocationLandmark')?.addEventListener('click', findMyLocation);

  document.getElementById('settingsPanel')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) toggleSettings();
  });
  document.getElementById('btnSettingsClose')?.addEventListener('click', toggleSettings);
  document.getElementById('btnResetApp')?.addEventListener('click', resetApp);

  document.getElementById('placeModal')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal();
  });
  document.getElementById('btnModalClose')?.addEventListener('click', closeModal);

  document.getElementById('weatherModal')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget && typeof WeatherService !== 'undefined') WeatherService.closeModal();
  });

  document.getElementById('guideModal')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeGuide();
  });
  document.getElementById('btnGuideClose')?.addEventListener('click', closeGuide);

  document.getElementById('tagPopupOverlay')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeTagPopup();
  });
  document.getElementById('btnFilterByLandmark')?.addEventListener('click', filterByLandmark);
  document.getElementById('btnOpenLandmarkMap')?.addEventListener('click', openLandmarkMap);
  document.getElementById('btnOpenLandmarkGuide')?.addEventListener('click', openLandmarkGuide);
}

// ── 설정 패널 열기/닫기 ──
function toggleSettings() {
  const panel = document.getElementById('settingsPanel');
  const btn = document.getElementById('settingsBtn');
  if (!panel) return;

  const isOpen = panel.classList.contains('open');
  panel.classList.toggle('open', !isOpen);
  btn?.classList.toggle('active', !isOpen);
}

async function resetApp() {
  if (confirm('앱을 초기화하고 최신 데이터를 받아오시겠습니까?\n(저장된 설정과 캐시가 모두 삭제됩니다)')) {
    if (typeof AudioGuideController !== 'undefined') AudioGuideController.stop();
    ['it_tuscany_subtab', 'it_siena_subtab', 'it_audio_rate', 'it_audio_progress_v1'].forEach(k => localStorage.removeItem(k));
    try {
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        for (let registration of registrations) await registration.unregister();
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map(key => caches.delete(key)));
      }
    } catch (e) { console.error(e); }
    window.location.reload();
  }
}

window.resetApp = resetApp;
window.switchTab = switchTab;
window.switchTuscanySubTab = (subTabKey) => UI.switchTuscanySubTab(subTabKey);
window.switchSienaSubTab = (subTabKey) => UI.switchSienaSubTab(subTabKey);
window.onSearch = onSearch;
window.findMyLocation = findMyLocation;
window.clearLandmarkFilter = clearLandmarkFilter;
window.selectDay = selectDay;
window.selectCat = selectCat;
window.onLandmarkSearch = onLandmarkSearch;
window.selectLandmarkDay = selectLandmarkDay;
window.selectLandmarkCat = selectLandmarkCat;
window.selectRouteDay = selectRouteDay;
window.showPlaceFromRoute = showPlaceFromRoute;
window.toggleSave = toggleSave;
window.openMap = openMap;
window.openDirections = openDirections;
window.openSearch = openSearch;
window.openReview = openReview;
window.openKrReview = openKrReview;
window.filterByLandmark = filterByLandmark;
window.goToFood = goToFood;
window.goToNearbyFood = goToNearbyFood;
window.closeModal = closeModal;
window.closeGuide = closeGuide;
window.closeTagPopup = closeTagPopup;
window.openLandmarkMap = openLandmarkMap;
window.openLandmarkGuide = openLandmarkGuide;
window.toggleDay = toggleDay;
window.updateModalSaveBtn = updateModalSaveBtn;
window.toggleSaveFromGuide = toggleSaveFromGuide;

document.addEventListener('DOMContentLoaded', init);
