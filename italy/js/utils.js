// ═══════════════════════════════════════════════════════════════════════════
// UTILITY FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════

// 두 좌표 간 거리 계산 (Haversine Formula) -> 미터(m) 단위 반환
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

window.getDistance = getDistance;

function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
window.esc = esc;

// 예약 필수 장소 배지 (사전 예약이 꼭 필요한 이탈리아 주요 명소)
const RESERVATION_REQUIRED_PLACES = [
  '산타 마리아 델레 그라치에 교회',
  '최후의 만찬',
  '밀라노 대성당',
  '아우론조 산장',
  '트레치메 디 라바레도',
  '콘타리니 델 보볼로 궁전',
  '산마르코 대성당',
  '산마르코 종탑'
];

window.getLCBadgeHtml = function(name, activity = '') {
  if (!name && !activity) return '';
  const isTarget = RESERVATION_REQUIRED_PLACES.some(
    p => (name && name.includes(p)) || (activity && activity.includes(p))
  );
  if (isTarget) return '<span class="lc-badge">예약필수</span>';
  return '';
};
