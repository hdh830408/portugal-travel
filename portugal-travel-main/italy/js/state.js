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
  ai: {
    provider: 'google',
    model: localStorage.getItem('it_model') || 'gemini-1.5-flash',
    open: false,
    loading: false
  },
  ui: { tagPopupLandmark: null }
};
