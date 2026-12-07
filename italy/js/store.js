// ═══════════════════════════════════════════════════════════════════════════
// STORE (Pub/Sub State Management)
// ═══════════════════════════════════════════════════════════════════════════

const Store = {
  state: window.AppState,
  events: {},

  subscribe(event, callback) {
    if (!this.events[event]) this.events[event] = [];
    this.events[event].push(callback);
  },

  publish(event, data) {
    if (this.events[event]) {
      this.events[event].forEach(cb => cb(data));
    }
  },

  setTab(tab) {
    this.state.tab = tab;
    this.publish('tabChange', tab);
  },

  setFoodFilter(key, value) {
    this.state.filters.food[key] = value;
    this.publish('foodFilterChange', { key, value });
  },

  setLandmarkFilter(key, value) {
    this.state.filters.landmark[key] = value;
    this.publish('landmarkFilterChange', { key, value });
  },

  toggleSave(name) {
    const isSaved = this.state.saved.has(name);
    if (isSaved) this.state.saved.delete(name);
    else this.state.saved.add(name);

    localStorage.setItem('it_saved', JSON.stringify([...this.state.saved]));
    this.publish('saveChange', { name, isSaved: !isSaved });
  },

  setRouteDay(day) {
    this.state.route.day = day;
    this.publish('routeChange', day);
  },

  setAIState(key, value) {
    this.state.ai[key] = value;
    this.publish('aiChange', { key, value });
  },

  setUIState(key, value) {
    this.state.ui[key] = value;
  }
};

window.Store = Store;
