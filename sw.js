const CACHE_NAME = 'travel-archive-v101';
const ASSETS = [
  './',
  './index.html',
  './portugal.html',
  './portugal_data.js',
  './portugal_guides.js',
  './coords_data.js',
  './css/styles.css',
  './js/app.js?v=37',
  './js/ui-components.js?v=37',
  './italy/index.html',
  './italy/css/styles.css',
  './italy/css/field-sequence.css',
  './italy/field_sequences.js',
  './italy/images/siena_duomo_plan.jpg',
  './italy/images/valdorcia_day6pm.jpg',
  './italy/audio_guides.js',
  './italy/italy_data.js',
  './italy/italy_guides.js',
  './italy/js/app.js',
  './italy/js/audio-guide.js',
  './italy/js/weather.js',
  './italy/js/ui-components.js',
  './manifest.json',
  './icons/icon-192x192.png'
];

// 설치 (캐싱 및 즉시 대기 해제)
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

// 활성화 (구버전 캐시 정리 및 즉시 제어)
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) return caches.delete(key);
        })
      );
    }).then(() => self.clients.claim())
  );
});

// 요청 (Network First 전략: HTTP 캐시 우회 재검증 우선, 오프라인 시 캐시 사용)
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (e.request.headers.get('range') || e.request.destination === 'audio' || e.request.url.endsWith('.mp3')) return;
  const url = new URL(e.request.url);
  const networkFetch = url.origin === self.location.origin
    ? fetch(e.request.url, { cache: 'no-cache' })
    : fetch(e.request);

  e.respondWith(
    networkFetch
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const resClone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, resClone));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});