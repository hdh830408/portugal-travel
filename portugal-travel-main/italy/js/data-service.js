// ═══════════════════════════════════════════════════════════════════════════
// DATA SERVICE (Italy Travel Guide)
// ═══════════════════════════════════════════════════════════════════════════

const DataService = {
  masterPlaces: {},
  placeIdMap: {},
  appData: {},
  landmarkToFoodsMap: {},

  init: function() {
    console.log('🔄 [DataService] Initializing...');

    try {
      const customPlacesJson = localStorage.getItem('it_custom_places');
      if (customPlacesJson) {
        const customPlaces = JSON.parse(customPlacesJson);
        if (Array.isArray(customPlaces)) {
          PLACES.push(...customPlaces);
        }
      }
    } catch (e) { console.error('Failed to load custom places', e); }

    this.initializeIdSystem();
    this.buildMasterData();
    this.buildReverseMaps();
    this.updateRoutes();
    this.buildAppData();

    window.MASTER_PLACES = this.masterPlaces;
    window.PLACE_ID_MAP = this.placeIdMap;
    window.APP_DATA = this.appData;
    console.log('✅ [DataService] Initialization Complete');
  },

  initializeIdSystem: function() {
    const CITY_CODES = {
      'Milano': 'MIL', 'Milan': 'MIL', 'Roma': 'ROM', 'Rome': 'ROM',
      'Firenze': 'FLR', 'Florence': 'FLR', 'Venezia': 'VCE', 'Venice': 'VCE',
      'Napoli': 'NAP', 'Naples': 'NAP', 'Bologna': 'BLQ', 'Pisa': 'PSA',
      'Verona': 'VRN', 'Como': 'COM', 'Amalfi': 'AMA', 'Sorrento': 'SOR',
      'Pompei': 'POM', 'Siena': 'SIE', 'Cinque Terre': 'CTQ',
      'Dolomiti': 'DOL', 'Ortisei': 'ORT', 'Val Gardena': 'VGA',
      'Canazei': 'CAN', 'Carezza': 'CAR', 'Braies': 'BRA',
      'Misurina': 'MIS', 'Auronzo': 'AUR', 'Cortina': 'COR',
      'Mestre': 'VCE', 'Pordoi': 'POR', 'Sella': 'SEL', 'Seceda': 'SEC',
      'San Marco': 'VCE', 'Rialto': 'VCE', 'Accademia': 'VCE', 'Santa Lucia': 'VCE',
      'San Gimignano': 'TUS', 'Siena': 'TUS', 'Toscana': 'TUS'
    };
    const STOP_WORDS = ['RISTORANTE', 'TRATTORIA', 'OSTERIA', 'CAFE', 'BAR', 'HOTEL', 'PIAZZA', 'VIA', 'DI', 'DELLA', 'DEL', 'DEI', 'DAL'];

    PLACES.forEach(place => {
      if (place.id) {
        this.placeIdMap[place.name] = place.id;
        return;
      }

      let cityCode = 'ITA';
      for (const [city, code] of Object.entries(CITY_CODES)) {
        if ((place.address && place.address.includes(city)) ||
            (place.searchName && place.searchName.includes(city))) {
          cityCode = code;
          break;
        }
      }

      let baseName = place.searchName || place.name;
      let slug = baseName
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9\s]/g, '')
        .toUpperCase()
        .split(/\s+/)
        .filter(word => !STOP_WORDS.includes(word) && word.length > 1)
        .slice(0, 3)
        .join('_');

      if (!slug) slug = 'PLACE_' + Math.floor(Math.random() * 10000);

      let id = `${cityCode}_${slug}`;
      let counter = 1;
      let uniqueId = id;
      while (PLACES.some(p => p.id === uniqueId)) {
        uniqueId = `${id}_${counter++}`;
      }

      place.id = uniqueId;
      this.placeIdMap[place.name] = uniqueId;
    });
  },

  buildMasterData: function() {
    PLACES.forEach(place => {
      if (!place.id) return;
      this.masterPlaces[place.id] = {
        id: place.id,
        name: place.name,
        searchName: place.searchName,
        type: place.type,
        metadata: {
          rating: place.rating,
          price: place.price,
          hours: place.hours,
          address: place.address,
          description: place.description
        },
        coords: (typeof PLACE_COORDS !== 'undefined') ? PLACE_COORDS[place.name] : null,
        content: {},
        references: { nearbyFoodIds: [], nearbyLandmarkIds: [] }
      };
    });

    Object.values(this.masterPlaces).forEach(masterPlace => {
      const name = masterPlace.name;
      if (typeof LANDMARK_DETAILS !== 'undefined' && LANDMARK_DETAILS[name]) {
        Object.assign(masterPlace.content, LANDMARK_DETAILS[name]);
      }
      if (typeof PLACE_GUIDES !== 'undefined' && PLACE_GUIDES[name]) {
        const guide = PLACE_GUIDES[name];
        if (guide.subtitle) masterPlace.content.subtitle = guide.subtitle;
        if (guide.history) masterPlace.content.history = guide.history;
        if (guide.photoSpots) masterPlace.content.photoSpots = guide.photoSpots;
        if (guide.visitTips) masterPlace.content.visitTips = guide.visitTips;
        if (guide.emoji) masterPlace.content.icon = guide.emoji;
        if (guide.nearbyFood) {
          masterPlace.references.nearbyFoodIds = guide.nearbyFood.map(n => this.placeIdMap[n]).filter(Boolean);
        }
      }
      if (typeof NEARBY_LANDMARKS !== 'undefined' && NEARBY_LANDMARKS[name]) {
        masterPlace.references.nearbyLandmarkIds = NEARBY_LANDMARKS[name].map(n => this.placeIdMap[n]).filter(Boolean);
      }
    });
  },

  buildReverseMaps: function() {
    this.landmarkToFoodsMap = {};
    if (typeof NEARBY_LANDMARKS !== 'undefined') {
      for (const [foodName, landmarks] of Object.entries(NEARBY_LANDMARKS)) {
        landmarks.forEach(landmark => {
          if (!this.landmarkToFoodsMap[landmark]) {
            this.landmarkToFoodsMap[landmark] = [];
          }
          if (!this.landmarkToFoodsMap[landmark].includes(foodName)) {
            this.landmarkToFoodsMap[landmark].push(foodName);
          }
        });
      }
    }
  },

  updateRoutes: function() {
    if (typeof ROUTES === 'undefined') return;
    Object.keys(ROUTES).forEach(dayKey => {
      ROUTES[dayKey].sections.forEach(section => {
        section.placeIds = section.places.map(name => this.placeIdMap[name]).filter(Boolean);
        if (section.highlights) {
          section.highlightIds = section.highlights.map(name => this.placeIdMap[name]).filter(Boolean);
        }
      });
    });
  },

  buildAppData: function() {
    const dayMap = {};
    ITINERARY.forEach(d => {
      dayMap[d.day] = {
        dayNum: d.day,
        title: `${d.date} — ${d.title.split('—')[1]?.trim() || d.title}`,
        categories: {}
      };
    });

    PLACES.forEach((place) => {
      (place.days || []).forEach(dayKey => {
        if (!dayMap[dayKey]) return;
        const cat = TYPE_LABELS[place.type] || '🍴 기타';
        if (!dayMap[dayKey].categories[cat]) dayMap[dayKey].categories[cat] = [];
        dayMap[dayKey].categories[cat].push({
          ...place,
          rank: dayMap[dayKey].categories[cat].length + 1,
          day: dayKey,
          category: cat,
          meta: `★ ${place.rating}${place.price}${place.hours}`
        });
      });
    });

    this.appData = {
      foodByDay: Object.values(dayMap).map(d => ({
        ...d,
        categories: Object.entries(d.categories).map(([cat, places]) => ({ category: cat, places }))
      })),
      allPlaces: PLACES.flatMap((place, idx) =>
        (place.days || []).map(dayKey => ({
          ...place,
          day: dayKey,
          category: TYPE_LABELS[place.type],
          rank: idx + 1,
          meta: `★ ${place.rating}${place.price}${place.hours}`
        }))
      ),
      itinerary: ITINERARY.map((d, i) => ({
        id: i + 1,
        day: d.day,
        dayLabel: d.day + (d.date ? ' ' + d.date.split(' ')[0] : ''),
        title: d.title,
        schedule: d.schedule,
        tips: d.tips,
        transport: d.transport
      }))
    };
  },

  getFilteredPlaces: function(filters) {
    let places = this.appData.allPlaces || [];
    if (!filters.nearbyLandmark) {
      if (filters.day !== 'all') places = places.filter(p => p.day === filters.day);
      if (filters.cat !== 'all') places = places.filter(p => p.type === filters.cat);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      places = places.filter(p =>
        (p.name || '').toLowerCase().includes(q) ||
        (p.address || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q)
      );
    }
    if (filters.nearbyLandmark) {
      let nearbyNames = [];
      if (typeof PLACE_COORDS !== 'undefined' && PLACE_COORDS[filters.nearbyLandmark]) {
        const nearbyFoods = this.getNearbyFoodsByGPS(filters.nearbyLandmark, 600);
        nearbyNames = nearbyFoods.map(f => f.name);
      }
      if (nearbyNames.length === 0) {
        nearbyNames = this.getFoodsByLandmark(filters.nearbyLandmark);
      }
      places = places.filter(p => nearbyNames.includes(p.name));
    }
    return places;
  },

  getFoodsByLandmark: function(landmarkName) {
    return this.landmarkToFoodsMap[landmarkName] || [];
  },

  getNearbyFoodsByGPS: function(centerPlaceName, radiusMeters = 600) {
    if (typeof PLACE_COORDS === 'undefined' || !PLACE_COORDS[centerPlaceName]) return [];
    const center = PLACE_COORDS[centerPlaceName];
    const results = [];
    const calcDist = (typeof window.getDistance === 'function') ? window.getDistance : () => 999999;

    PLACES.forEach(p => {
      if (!FOOD_TYPES.includes(p.type)) return;
      const targetCoords = PLACE_COORDS[p.name];
      if (!targetCoords) return;

      const dist = calcDist(center.lat, center.lng, targetCoords.lat, targetCoords.lng);
      if (dist <= radiusMeters) {
        results.push({ ...p, distance: dist });
      }
    });
    return results.sort((a, b) => a.distance - b.distance);
  },

  getNearbyFoodsDetails: function(landmarkName) {
    const names = this.getFoodsByLandmark(landmarkName);
    return names.map(name => PLACES.find(p => p.name === name)).filter(Boolean);
  },

  hasNearbyFoods: function(landmarkName) {
    return this.getFoodsByLandmark(landmarkName).length > 0;
  }
};
