// ═══════════════════════════════════════════════════════════════════════════
// GLOBAL STATE (Italy Travel Guide)
// ═══════════════════════════════════════════════════════════════════════════

window.AppState = {
  filters: {
    food: { day: 'all', cat: 'all', search: '', nearbyLandmark: null },
    landmark: { day: 'all', cat: 'all', search: '' }
  },
  tab: 'food',
  route: { day: 'DAY 1' },
  saved: new Set(JSON.parse(localStorage.getItem('it_saved') || '[]')),
  ui: { tagPopupLandmark: null }
};
