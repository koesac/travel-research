let DATA = null;
let sortKey = 'rank';
let sortAsc = true;
let hideDiscounted = false;
let selectedMonth = 'all'; // 'all' or '1'..'12'
let currentView = 'list'; // 'list' | 'map' | 'year'
let map = null;
let markerLayer = null;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_LETTERS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

const COUNTRY_CODES = {
  'Portugal': 'pt',
  'Cabo Verde': 'cv',
  'India': 'in',
  'Tanzania': 'tz',
  'Indonesia': 'id',
  'Vietnam': 'vn',
  'Comoros': 'km',
  'Malaysia': 'my',
  'France': 'fr',
  'Philippines': 'ph',
  'Kenya': 'ke',
  'São Tomé and Príncipe': 'st',
  'Jamaica': 'jm',
  'Sri Lanka': 'lk',
  'Madagascar': 'mg',
  'Mozambique': 'mz',
  'Equatorial Guinea': 'gq',
  'Seychelles': 'sc'
};

function flagHtml(country) {
  const code = COUNTRY_CODES[country];
  if (!code) return '<span class="flag" aria-hidden="true">🌍</span>';
  return `<img class="flag-img" src="https://flagcdn.com/${code}.svg" alt="${country} flag" width="22" height="16" loading="lazy" />`;
}

const COORDS_FALLBACK = {
  'azores-other': [38.722, -27.221],
  'madeira': [32.6669, -16.9241],
  'cabo-verde': [16.8901, -24.9804],
  'andamans': [11.9761, 92.9876],
  'pemba': [-5.0319, 39.7756],
  'indonesia-beyond-bali': [-8.4964, 119.8877],
  'vietnam': [15.8801, 108.338],
  'comoros': [-11.7172, 43.2473],
  'malaysia': [6.35, 99.8],
  'reunion': [-21.1151, 55.5364],
  'mafia-island': [-7.9167, 39.6667],
  'philippines': [9.1732, 124.7299],
  'lamu': [-2.2717, 40.902],
  'sao-tome': [0.3365, 6.7273],
  'jamaica-south-coast': [17.8875, -77.7689],
  'sri-lanka': [8.5874, 81.2152],
  'madagascar': [-13.3333, 48.2667],
  'bazaruto': [-21.65, 35.48],
  'mayotte': [-12.8275, 45.1662],
  'bioko': [3.7504, 8.7371],
  'aldabra': [-9.4167, 46.3667]
};

const STATUS_COLORS = {
  top_pick: '#059669',
  strong: '#0284c7',
  good: '#6d28d9',
  maybe: '#d97706',
  adventurous: '#d97706',
  needs_research: '#d97706',
  discounted: '#dc2626'
};

const SEASON_COLORS = {
  high: '#059669',
  shoulder: '#0284c7',
  low: '#d97706',
  avoid: '#dc2626'
};

const ICONS = {
  plane: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>',
  wine: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 22h8"/><path d="M7 10h10"/><path d="M12 15v7"/><path d="M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  waves: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>',
  drop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>'
};

const STATUS_LABELS = {
  top_pick: 'Top Pick',
  strong: 'Strong',
  good: 'Good',
  maybe: 'Maybe',
  adventurous: 'Adventurous',
  needs_research: 'Needs Research',
  discounted: 'Discounted'
};

const SKYTEAM_LABELS = {
  direct_virgin: 'Virgin Direct',
  skyteam_partner: 'SkyTeam',
  non_alliance_partner: 'Partner',
  none: 'No SkyTeam',
  unknown: 'Unknown'
};

const STOPS_LABELS = {
  direct: 'Direct',
  '1_stop': '1 stop',
  '2_plus_stops': '2+ stops',
  unknown: 'Unknown'
};

const WINE_LABELS = {
  yes: 'Cheap wine',
  moderate: 'Mid wine',
  no: 'Pricey wine',
  unknown: 'Wine ?'
};

const NUT_LABELS = {
  low: 'Low nuts',
  moderate: 'Mod nuts',
  high: 'High nuts',
  unknown: 'Nuts ?'
};

const SEASON_SCORE = { high: 1, shoulder: 2, low: 3, avoid: 4 };

function shortTime(str) {
  if (!str) return '';
  return str.replace(/\s*\(.*?\)/g, '').replace(/\s+direct.*$/i, '').replace(/\s+total$/i, '').trim();
}

function getMonthData(d, m) {
  if (m === 'all') return null;
  const num = Number(m);
  const arr = d.weather_seasons && d.weather_seasons.monthly_climate;
  if (Array.isArray(arr)) {
    return arr.find(x => x.month === num) || null;
  }
  return null;
}

function tempRangePos(low, high, minAll = 8, maxAll = 36) {
  const span = Math.max(1, maxAll - minAll);
  const left = Math.max(0, Math.min(100, ((low - minAll) / span) * 100));
  const right = Math.max(0, Math.min(100, ((high - minAll) / span) * 100));
  return { left, width: Math.max(12, right - left) };
}

function renderYearStrip(d, extraClass = '') {
  const arr = d.weather_seasons && d.weather_seasons.monthly_climate;
  if (!Array.isArray(arr) || arr.length === 0) return '';
  const cells = arr.map(m => {
    const rainPct = Math.min(100, Math.round((m.rain_mm / 250) * 100));
    const tip = `${MONTHS[m.month - 1]}: ${m.low_c}°–${m.high_c}°C · ${m.rain_mm}mm rain (${m.season})`;
    return `<span class="ys-cell ys-${m.season}" title="${tip}"><span class="ys-rain" style="height:${rainPct}%"></span><span class="ys-label">${MONTH_LETTERS[m.month - 1]}</span></span>`;
  }).join('');
  return `<div class="year-strip ${extraClass}" aria-label="12-month season and rainfall strip">${cells}</div>`;
}

function renderMonthSummary(d, m) {
  if (m === 'all') {
    const strip = renderYearStrip(d);
    return `<div>${d.weather_seasons.best_months}</div>${strip}`;
  }
  const md = getMonthData(d, m);
  if (!md) {
    return `<span class="dest-region">No ${MONTHS[Number(m) - 1]} data yet</span>`;
  }
  const pos = tempRangePos(md.low_c, md.high_c);
  return `
    <div class="mini-weather">
      <span>${md.low_c}°</span>
      <span class="mini-bar-track"><span class="mini-bar-fill" style="left:${pos.left}%;width:${pos.width}%"></span></span>
      <span>${md.high_c}°</span>
      <span class="c-season s-${md.season}">${md.season}</span>
    </div>
    <div class="dest-region" style="margin-top:2px">${md.rain_mm}mm rain${md.note ? ' · ' + md.note : ''}</div>
  `;
}

async function loadDestinations() {
  try {
    const idxRes = await fetch('data/index.json');
    if (idxRes.ok) {
      const idx = await idxRes.json();
      if (Array.isArray(idx.destinations) && idx.destinations.length > 0) {
        const list = await Promise.all(
          idx.destinations.map(id => fetch(`data/destinations/${id}.json`).then(r => r.json()))
        );
        return { last_updated: idx.last_updated || '', destinations: list };
      }
    }
  } catch (_) {
    // Fall back to legacy monolithic file
  }
  const res = await fetch('data/destinations.json');
  return res.json();
}

async function init() {
  DATA = await loadDestinations();
  bindEvents();
  render();
}

function getFiltered() {
  const q = document.getElementById('searchInput').value.trim().toLowerCase();
  const status = document.getElementById('statusFilter').value;
  const stops = document.getElementById('stopsFilter').value;
  const wine = document.getElementById('wineFilter').value;
  const sky = document.getElementById('skyteamFilter').value;
  const allergy = document.getElementById('allergyFilter').value;

  return DATA.destinations.filter(d => {
    if (hideDiscounted && d.status === 'discounted') return false;
    if (status !== 'all' && d.status !== status) return false;
    if (stops === 'direct_1' && !['direct', '1_stop'].includes(d.flights_status.flight_stops)) return false;
    if (stops === 'direct' && d.flights_status.flight_stops !== 'direct') return false;
    if (stops === '2_plus_stops' && d.flights_status.flight_stops !== '2_plus_stops') return false;
    if (wine !== 'all' && d.alcohol_wine.good_cheap_wine !== wine) return false;
    if (sky === 'covered' && !['direct_virgin', 'skyteam_partner'].includes(d.flights_status.virgin_skyteam)) return false;
    if (sky === 'none' && ['direct_virgin', 'skyteam_partner'].includes(d.flights_status.virgin_skyteam)) return false;
    if (allergy === 'low_mod' && !['low', 'moderate'].includes(d.nut_allergy.risk_level)) return false;
    if (allergy === 'high' && d.nut_allergy.risk_level !== 'high') return false;
    if (allergy === 'unknown' && d.nut_allergy.risk_level !== 'unknown') return false;
    if (q) {
      const hay = JSON.stringify(d).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }).sort((a, b) => {
    if (sortKey === 'month' && selectedMonth !== 'all') {
      const ma = getMonthData(a, selectedMonth);
      const mb = getMonthData(b, selectedMonth);
      const sa = ma ? (SEASON_SCORE[ma.season] || 5) : 6;
      const sb = mb ? (SEASON_SCORE[mb.season] || 5) : 6;
      if (sa !== sb) return sa - sb;
      return a.rank - b.rank;
    }
    if (sortKey === 'gaps') {
      return sortAsc ? a.gaps.length - b.gaps.length : b.gaps.length - a.gaps.length;
    }
    let va = a[sortKey], vb = b[sortKey];
    if (typeof va === 'string') return sortAsc ? va.localeCompare(vb) : vb.localeCompare(va);
    return sortAsc ? va - vb : vb - va;
  });
}

function tagTone(val, greenVals, redVals, blueVals = []) {
  if (greenVals.includes(val)) return 't-green';
  if (blueVals.includes(val)) return 't-blue';
  if (redVals.includes(val)) return 't-red';
  if (val === 'unknown' || val === 'none') return 't-muted';
  return 't-amber';
}

function updateFilterHighlights() {
  const selects = ['monthFilter', 'statusFilter', 'stopsFilter', 'wineFilter', 'skyteamFilter', 'allergyFilter'];
  let anyActive = hideDiscounted || document.getElementById('searchInput').value.trim() !== '';
  selects.forEach(id => {
    const el = document.getElementById(id);
    const active = el.value !== 'all';
    el.classList.toggle('is-active', active);
    if (active) anyActive = true;
  });
  document.getElementById('resetFilters').hidden = !anyActive;
  document.getElementById('weatherColHeader').textContent =
    selectedMonth === 'all' ? 'Weather / Best' : `${MONTHS[Number(selectedMonth) - 1]} Weather`;
}

function ensureMap() {
  if (map || typeof L === 'undefined') return;
  map = L.map('map', { worldCopyJump: true, scrollWheelZoom: true }).setView([10, 25], 2);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 18
  }).addTo(map);
  markerLayer = L.layerGroup().addTo(map);
}

function renderMap(rows) {
  ensureMap();
  if (!map || !markerLayer) return;
  markerLayer.clearLayers();

  const byMonth = selectedMonth !== 'all';
  const mName = byMonth ? MONTHS[Number(selectedMonth) - 1] : '';

  const legend = document.getElementById('mapLegend');
  if (byMonth) {
    legend.innerHTML = `
      <span>Pins coloured by <strong>${mName} season</strong>:</span>
      <span class="legend-item"><span class="legend-dot" style="background:#059669"></span>High</span>
      <span class="legend-item"><span class="legend-dot" style="background:#0284c7"></span>Shoulder</span>
      <span class="legend-item"><span class="legend-dot" style="background:#d97706"></span>Low</span>
      <span class="legend-item"><span class="legend-dot" style="background:#dc2626"></span>Avoid</span>
      <span class="legend-item"><span class="legend-dot" style="background:#94a3b8"></span>No data</span>
    `;
  } else {
    legend.innerHTML = `
      <span>Pins coloured by <strong>status</strong>:</span>
      <span class="legend-item"><span class="legend-dot" style="background:#059669"></span>Top Pick</span>
      <span class="legend-item"><span class="legend-dot" style="background:#0284c7"></span>Strong</span>
      <span class="legend-item"><span class="legend-dot" style="background:#6d28d9"></span>Good</span>
      <span class="legend-item"><span class="legend-dot" style="background:#d97706"></span>Maybe / Research</span>
      <span class="legend-item"><span class="legend-dot" style="background:#dc2626"></span>Discounted</span>
    `;
  }

  const latLngs = [];
  rows.forEach(d => {
    const coords = d.coords || COORDS_FALLBACK[d.id];
    if (!coords) return;
    latLngs.push(coords);

    const md = byMonth ? getMonthData(d, selectedMonth) : null;
    const color = byMonth
      ? (md ? (SEASON_COLORS[md.season] || '#94a3b8') : '#94a3b8')
      : (STATUS_COLORS[d.status] || '#64748b');

    const icon = L.divIcon({
      className: '',
      html: `<div class="map-pin ${d.status === 'discounted' ? 'is-discounted' : ''}" style="background:${color}">${d.rank}</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });

    const flag = flagHtml(d.country);
    const st = shortTime(d.flights_status.travel_time_from_london);
    const weatherLine = byMonth
      ? (md ? `${mName}: ${md.low_c}°–${md.high_c}°C · ${md.rain_mm}mm · <strong>${md.season}</strong>` : `${mName}: no climate data yet`)
      : `Best: ${d.weather_seasons.best_months}`;

    const popupHtml = `
      <div class="map-popup">
        <div class="map-popup-head">${flag} <span>#${d.rank} ${d.name}</span></div>
        <div class="map-popup-meta">
          ${STATUS_LABELS[d.status] || d.status} &middot; ${STOPS_LABELS[d.flights_status.flight_stops]}${st ? ' (' + st + ')' : ''}<br/>
          ${weatherLine}
        </div>
        <button class="map-popup-btn" data-open-id="${d.id}">View details &rarr;</button>
      </div>
    `;

    const marker = L.marker(coords, { icon }).bindPopup(popupHtml);
    marker.on('popupopen', e => {
      const btn = e.popup.getElement().querySelector('[data-open-id]');
      if (btn) btn.addEventListener('click', () => openDrawer(btn.dataset.openId));
    });
    marker.addTo(markerLayer);
  });

  if (latLngs.length > 0) {
    map.fitBounds(latLngs, { padding: [36, 36], maxZoom: 6 });
  }
}

function renderYearMatrix(rows) {
  const head = document.getElementById('yearHead');
  head.innerHTML = `<th>Destination</th>` + MONTHS.map((m, i) => {
    const num = String(i + 1);
    const active = selectedMonth === num && sortKey === 'month';
    return `<th class="ym-th ${active ? 'is-active' : ''}" data-ym="${num}" title="Sort by best weather in ${m}">${m}</th>`;
  }).join('');

  head.querySelectorAll('.ym-th').forEach(th => {
    th.addEventListener('click', () => {
      selectedMonth = th.dataset.ym;
      sortKey = 'month';
      sortAsc = true;
      document.getElementById('monthFilter').value = selectedMonth;
      document.getElementById('sortSelect').value = 'month:asc';
      render();
    });
  });

  const body = document.getElementById('yearBody');
  body.innerHTML = rows.map(d => {
    const flag = flagHtml(d.country);
    const arr = d.weather_seasons && d.weather_seasons.monthly_climate;
    const cells = MONTHS.map((_, i) => {
      const m = Array.isArray(arr) ? arr.find(x => x.month === i + 1) : null;
      if (!m) return `<td><span class="ym-empty">—</span></td>`;
      const tip = `${d.name} (${MONTHS[i]}): ${m.low_c}°–${m.high_c}°C · ${m.rain_mm}mm rain · ${m.season}`;
      return `
        <td>
          <div class="ym-cell ym-${m.season}" data-id="${d.id}" data-month="${i + 1}" title="${tip}">
            <div class="ym-temp">${m.high_c}°</div>
            <div class="ym-rain">${m.rain_mm}mm</div>
          </div>
        </td>
      `;
    }).join('');

    return `
      <tr class="${d.status === 'discounted' ? 'is-discounted' : ''}">
        <td data-id="${d.id}" style="cursor:pointer">
          <div class="dest-cell">
            ${flag}
            <div>
              <div class="dest-name">#${d.rank} ${d.name}</div>
              <div class="dest-region">${d.country}</div>
            </div>
          </div>
        </td>
        ${cells}
      </tr>
    `;
  }).join('');

  body.querySelectorAll('td[data-id]').forEach(td => {
    td.addEventListener('click', () => openDrawer(td.dataset.id));
  });
  body.querySelectorAll('.ym-cell').forEach(cell => {
    cell.addEventListener('click', () => {
      openDrawer(cell.dataset.id, Number(cell.dataset.month));
    });
  });
}

function setView(mode) {
  currentView = mode;
  const isList = mode === 'list';
  const isMap = mode === 'map';
  const isYear = mode === 'year';

  document.getElementById('viewListBtn').classList.toggle('is-active', isList);
  document.getElementById('viewListBtn').setAttribute('aria-pressed', String(isList));
  document.getElementById('viewMapBtn').classList.toggle('is-active', isMap);
  document.getElementById('viewMapBtn').setAttribute('aria-pressed', String(isMap));
  document.getElementById('viewYearBtn').classList.toggle('is-active', isYear);
  document.getElementById('viewYearBtn').setAttribute('aria-pressed', String(isYear));

  document.getElementById('desktopView').hidden = !isList;
  document.getElementById('mobileView').hidden = !isList;
  document.getElementById('mapView').hidden = !isMap;
  document.getElementById('yearView').hidden = !isYear;

  const rows = getFiltered();
  if (isMap) {
    renderMap(rows);
    setTimeout(() => { if (map) map.invalidateSize(); }, 50);
  } else if (isYear) {
    renderYearMatrix(rows);
  }
}

function render() {
  updateFilterHighlights();
  const rows = getFiltered();
  document.getElementById('resultCount').textContent = `${rows.length}/${DATA.destinations.length}`;
  document.getElementById('emptyState').hidden = rows.length > 0;

  if (currentView === 'map') {
    renderMap(rows);
  } else if (currentView === 'year') {
    renderYearMatrix(rows);
  }

  // Desktop table
  const tbody = document.getElementById('tableBody');
  tbody.innerHTML = rows.map(d => {
    const flag = flagHtml(d.country);
    const stopsTone = tagTone(d.flights_status.flight_stops, ['direct'], ['2_plus_stops'], ['1_stop']);
    const wineTone = tagTone(d.alcohol_wine.good_cheap_wine, ['yes'], ['no']);
    const skyTone = tagTone(d.flights_status.virgin_skyteam, ['direct_virgin'], [], ['skyteam_partner']);
    const snorkTone = tagTone(d.ocean_activities.snorkelling_quality, ['excellent'], ['limited'], ['good']);
    const nutTone = tagTone(d.nut_allergy.risk_level, ['low'], ['high']);

    return `
      <tr class="${d.status === 'discounted' ? 'is-discounted' : ''}" data-id="${d.id}">
        <td><span class="rank-num">${d.rank}</span></td>
        <td>
          <div class="dest-cell">
            ${flag}
            <div>
              <div class="dest-name">${d.name}</div>
              <div class="dest-region">${d.country} &middot; ${d.region}</div>
            </div>
          </div>
        </td>
        <td><span class="badge b-${d.status}">${STATUS_LABELS[d.status] || d.status}</span></td>
        <td>${renderMonthSummary(d, selectedMonth)}</td>
        <td>
          <span class="tag ${stopsTone}">${ICONS.plane}<span class="tag-text">${STOPS_LABELS[d.flights_status.flight_stops]}</span></span>
          <div class="dest-region" style="margin-top:3px">${shortTime(d.flights_status.travel_time_from_london)}</div>
        </td>
        <td>${d.costs.hotel_nightly}</td>
        <td><span class="tag ${wineTone}">${ICONS.wine}<span class="tag-text">${WINE_LABELS[d.alcohol_wine.good_cheap_wine]}</span></span></td>
        <td><span class="tag ${skyTone}">${ICONS.star}<span class="tag-text">${SKYTEAM_LABELS[d.flights_status.virgin_skyteam]}</span></span></td>
        <td><span class="tag ${snorkTone}">${ICONS.waves}<span class="tag-text">${d.ocean_activities.snorkelling_quality}</span></span></td>
        <td><span class="tag ${nutTone}">${ICONS.shield}<span class="tag-text">${NUT_LABELS[d.nut_allergy.risk_level]}</span></span></td>
        <td><span class="rank-num">${d.gaps.length}</span></td>
      </tr>
    `;
  }).join('');

  // Mobile cards
  const mobile = document.getElementById('mobileView');
  mobile.innerHTML = rows.map(d => {
    const flag = flagHtml(d.country);
    const stopsTone = tagTone(d.flights_status.flight_stops, ['direct'], ['2_plus_stops'], ['1_stop']);
    const wineTone = tagTone(d.alcohol_wine.good_cheap_wine, ['yes'], ['no']);
    const skyTone = tagTone(d.flights_status.virgin_skyteam, ['direct_virgin'], [], ['skyteam_partner']);
    const snorkTone = tagTone(d.ocean_activities.snorkelling_quality, ['excellent'], ['limited'], ['good']);
    const nutTone = tagTone(d.nut_allergy.risk_level, ['low'], ['high']);
    const st = shortTime(d.flights_status.travel_time_from_london);
    const md = getMonthData(d, selectedMonth);

    let monthTag = '';
    if (selectedMonth !== 'all') {
      const mName = MONTHS[Number(selectedMonth) - 1];
      if (md) {
        const mTone = md.season === 'high' ? 't-green' : md.season === 'shoulder' ? 't-blue' : md.season === 'avoid' ? 't-red' : 't-amber';
        monthTag = `<span class="tag ${mTone}">${ICONS.sun}<span class="tag-text">${mName}: ${md.low_c}°–${md.high_c}° · ${md.rain_mm}mm · ${md.season}</span></span>`;
      } else {
        monthTag = `<span class="tag t-muted">${ICONS.sun}<span class="tag-text">${mName}: no climate data yet</span></span>`;
      }
    }

    const cardStrip = selectedMonth === 'all' ? renderYearStrip(d, 'card-year-strip') : '';

    return `
      <article class="dest-card ${d.status === 'discounted' ? 'is-discounted' : ''}" data-id="${d.id}">
        <div class="card-top">
          <div class="card-head">
            ${flag}
            <div>
              <div class="card-title">#${d.rank} ${d.name}</div>
              <div class="card-sub">${d.country} &middot; ${d.region}</div>
            </div>
          </div>
          <span class="badge b-${d.status}">${STATUS_LABELS[d.status] || d.status}</span>
        </div>

        <div class="card-tags">
          ${monthTag}
          <span class="tag ${stopsTone}">${ICONS.plane}<span class="tag-text">${STOPS_LABELS[d.flights_status.flight_stops]}${st ? ' · ' + st : ''}</span></span>
          <span class="tag ${wineTone}">${ICONS.wine}<span class="tag-text">${WINE_LABELS[d.alcohol_wine.good_cheap_wine]}</span></span>
          <span class="tag ${skyTone}">${ICONS.star}<span class="tag-text">${SKYTEAM_LABELS[d.flights_status.virgin_skyteam]}</span></span>
          <span class="tag ${snorkTone}">${ICONS.waves}<span class="tag-text">${d.ocean_activities.snorkelling_quality}</span></span>
          <span class="tag ${nutTone}">${ICONS.shield}<span class="tag-text">${NUT_LABELS[d.nut_allergy.risk_level]}</span></span>
        </div>

        ${cardStrip}

        <div class="card-foot">
          <span class="card-foot-item">${ICONS.calendar}${d.weather_seasons.best_months}</span>
          <span class="card-foot-item">${d.gaps.length} gaps ${ICONS.chevron}</span>
        </div>
      </article>
    `;
  }).join('');

  document.querySelectorAll('#tableBody tr, #mobileView .dest-card').forEach(el => {
    el.addEventListener('click', () => openDrawer(el.dataset.id));
  });
}

function buildComboChartSvg(arr, activeM) {
  const W = 520, H = 156;
  const padL = 28, padR = 30, padT = 12, padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const colW = plotW / 12;

  const minT = Math.min(10, Math.floor((Math.min(...arr.map(x => x.low_c)) - 2) / 5) * 5);
  const maxT = Math.max(35, Math.ceil((Math.max(...arr.map(x => x.high_c)) + 2) / 5) * 5);
  const maxR = Math.max(200, Math.ceil(Math.max(...arr.map(x => x.rain_mm)) / 50) * 50);

  const xOf = idx => padL + colW * idx + colW / 2;
  const yTemp = t => padT + plotH - ((t - minT) / (maxT - minT)) * plotH;
  const yRain = r => padT + plotH - (r / maxR) * (plotH * 0.75);

  const gridLines = [minT, Math.round((minT + maxT) / 2), maxT].map(t => {
    const y = yTemp(t);
    return `
      <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="2 3" />
      <text x="${padL - 4}" y="${y + 3}" text-anchor="end" font-size="9.5" fill="#64748b">${t}°</text>
    `;
  }).join('');

  const rainAxis = `
    <text x="${W - padR + 4}" y="${padT + plotH}" font-size="9" fill="#0284c7">0mm</text>
    <text x="${W - padR + 4}" y="${yRain(maxR) + 3}" font-size="9" fill="#0284c7">${maxR}</text>
  `;

  const bars = arr.map((m, i) => {
    const bw = Math.max(10, colW * 0.52);
    const x = xOf(i) - bw / 2;
    const y = yRain(m.rain_mm);
    const h = Math.max(1, padT + plotH - y);
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="2.5" fill="#38bdf8" opacity="0.45" />`;
  }).join('');

  const hiPts = arr.map((m, i) => `${xOf(i).toFixed(1)},${yTemp(m.high_c).toFixed(1)}`);
  const loPts = arr.map((m, i) => `${xOf(i).toFixed(1)},${yTemp(m.low_c).toFixed(1)}`);
  const bandPoly = [...hiPts, ...[...loPts].reverse()].join(' ');

  const hasSea = arr.some(m => m.sea_c != null);
  const seaLine = hasSea
    ? `<polyline fill="none" stroke="#0d9488" stroke-width="1.6" stroke-dasharray="3 2" points="${arr.map((m, i) => m.sea_c != null ? `${xOf(i).toFixed(1)},${yTemp(m.sea_c).toFixed(1)}` : '').filter(Boolean).join(' ')}" />`
    : '';

  const seasonStrip = arr.map((m, i) => {
    const x = padL + colW * i + 2;
    const c = SEASON_COLORS[m.season] || '#94a3b8';
    return `<rect x="${x.toFixed(1)}" y="${padT + plotH + 4}" width="${(colW - 4).toFixed(1)}" height="4" rx="2" fill="${c}" />`;
  }).join('');

  const labels = arr.map((m, i) => `
    <text x="${xOf(i).toFixed(1)}" y="${H - 4}" text-anchor="middle" font-size="10" font-weight="600" fill="#475569">${MONTHS[m.month - 1]}</text>
  `).join('');

  const hits = arr.map((m, i) => `
    <rect class="chart-hit ${activeM === m.month ? 'is-selected' : ''}" data-cmonth="${m.month}" x="${(padL + colW * i).toFixed(1)}" y="${padT}" width="${colW.toFixed(1)}" height="${plotH + 10}" rx="4" />
  `).join('');

  return `
    <div class="climate-chart-card">
      <div class="climate-chart-head">
        <span class="chart-legend">
          <span class="chart-key"><span class="ck-swatch" style="background:#ea580c"></span>High °C</span>
          <span class="chart-key"><span class="ck-swatch" style="background:#0284c7"></span>Low °C</span>
          ${hasSea ? '<span class="chart-key"><span class="ck-swatch" style="background:#0d9488"></span>Sea °C</span>' : ''}
          <span class="chart-key"><span class="ck-bar" style="background:rgba(56,189,248,0.6)"></span>Rain mm</span>
        </span>
        <span>Tap a month for details</span>
      </div>
      <svg class="climate-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Annual temperature and rainfall chart">
        ${gridLines}
        ${rainAxis}
        ${bars}
        <polygon points="${bandPoly}" fill="#fb923c" opacity="0.22" />
        <polyline fill="none" stroke="#ea580c" stroke-width="2" points="${hiPts.join(' ')}" />
        <polyline fill="none" stroke="#0284c7" stroke-width="1.6" points="${loPts.join(' ')}" />
        ${seaLine}
        ${seasonStrip}
        ${labels}
        ${hits}
      </svg>
      <div class="climate-detail-box" id="climateDetailBox" hidden></div>
    </div>
  `;
}

function buildClimateWidget(d, focusMonth = null) {
  const arr = d.weather_seasons && d.weather_seasons.monthly_climate;
  if (!Array.isArray(arr) || arr.length === 0) {
    return `<div class="climate-empty">Monthly climate chart ready — add <code>monthly_climate</code> (12 months of high/low °C, rain mm &amp; season) in <code>data/destinations/${d.id}.json</code> to display the visual breakdown.</div>`;
  }

  const minAll = Math.min(...arr.map(x => x.low_c));
  const maxAll = Math.max(...arr.map(x => x.high_c));
  const activeM = focusMonth != null ? focusMonth : (selectedMonth === 'all' ? null : Number(selectedMonth));
  const md = activeM ? arr.find(x => x.month === activeM) : null;

  const summaryBadge = md
    ? `<span class="climate-summary-meta">${MONTHS[md.month - 1]}: ${md.low_c}°–${md.high_c}°C · ${md.rain_mm}mm · <span class="c-season s-${md.season}">${md.season}</span></span>`
    : `<span class="climate-summary-meta">${minAll}°–${maxAll}°C year-round</span>`;

  const rowsHtml = arr.map(m => {
    const pos = tempRangePos(m.low_c, m.high_c, minAll - 2, maxAll + 2);
    const sel = activeM === m.month ? 'is-selected' : '';
    return `
      <div class="climate-row ${sel}" data-cmonth="${m.month}">
        <span class="c-month">${MONTHS[m.month - 1]}</span>
        <span class="c-temp">${m.low_c}°</span>
        <span class="c-track"><span class="c-fill" style="left:${pos.left}%;width:${pos.width}%"></span></span>
        <span class="c-temp c-hi">${m.high_c}°</span>
        <span class="c-rain">${ICONS.drop}${m.rain_mm}mm</span>
        <span class="c-season s-${m.season}">${m.season}</span>
      </div>
    `;
  }).join('');

  return `
    ${buildComboChartSvg(arr, activeM)}
    <details class="climate-collapsible">
      <summary class="climate-toggle">
        <span class="climate-toggle-label">${ICONS.sun} Full 12-month table</span>
        <span class="climate-toggle-right">${summaryBadge}<span class="climate-chevron">${ICONS.chevron}</span></span>
      </summary>
      <div class="climate-body">
        <div class="climate-list" id="climateList">${rowsHtml}</div>
      </div>
    </details>
  `;
}

function showClimateMonthDetail(d, monthNum) {
  const arr = d.weather_seasons && d.weather_seasons.monthly_climate;
  if (!Array.isArray(arr)) return;
  const m = arr.find(x => x.month === monthNum);
  const box = document.getElementById('climateDetailBox');
  if (!m || !box) return;

  document.querySelectorAll('#climateList .climate-row, .chart-hit').forEach(el => {
    el.classList.toggle('is-selected', Number(el.dataset.cmonth) === monthNum);
  });

  const parts = [
    `<strong>${MONTHS[m.month - 1]}:</strong> ${m.low_c}°C–${m.high_c}°C`,
    `${m.rain_mm}mm rain${m.rain_days != null ? ` (${m.rain_days} rain days)` : ''}`,
    m.sea_c != null ? `Sea ${m.sea_c}°C` : null,
    `Season: <strong>${m.season}</strong>`,
    m.note ? `Note: ${m.note}` : null
  ].filter(Boolean);

  box.innerHTML = parts.join(' &middot; ');
  box.hidden = false;
}

function openDrawer(id, focusMonth = null) {
  const d = DATA.destinations.find(x => x.id === id);
  if (!d) return;
  const flag = flagHtml(d.country);

  const statusEl = document.getElementById('drawerStatus');
  statusEl.className = `badge b-${d.status}`;
  statusEl.textContent = `#${d.rank} · ${STATUS_LABELS[d.status] || d.status}`;
  document.getElementById('drawerTitle').innerHTML = `${flag} <span>${d.name}</span>`;
  document.getElementById('drawerSub').textContent = `${d.country} · ${d.region}`;

  const subs = d.sub_destinations.map(s => `
    <div class="sub-card">
      <strong>${s.name}</strong><span class="sub-vibe">${s.vibe}</span>
      <div>${s.notes}</div>
    </div>
  `).join('');

  const pairings = d.pairings.map(p => `<li>${p}</li>`).join('');
  const gaps = d.gaps.map(g => `<li>${g}</li>`).join('');

  document.getElementById('drawerBody').innerHTML = `
    <div class="detail-section">
      <h3>Overview &amp; Ranking</h3>
      <p style="margin-top:0">${d.summary}</p>
      <p style="margin-bottom:0;color:var(--muted)"><strong>Why ranked #${d.rank}:</strong> ${d.why_ranked}</p>
    </div>

    <div class="detail-section">
      <h3>${ICONS.calendar} Weather, Seasons &amp; Cultural Calendar</h3>
      ${buildClimateWidget(d, focusMonth)}
      <dl class="kv">
        <dt>Best months</dt><dd>${d.weather_seasons.best_months}</dd>
        <dt>Avoid months</dt><dd>${d.weather_seasons.avoid_months}</dd>
        <dt>High season</dt><dd>${d.weather_seasons.high_season}</dd>
        <dt>Low / shoulder</dt><dd>${d.weather_seasons.low_shoulder_season}</dd>
        <dt>Weather</dt><dd>${d.weather_seasons.weather_patterns}</dd>
        <dt>Festivals / Ramadan</dt><dd>${d.weather_seasons.festivals_religious}</dd>
      </dl>
    </div>

    <div class="detail-section">
      <h3>${ICONS.plane} Travel from London &amp; Virgin Gold</h3>
      <dl class="kv">
        <dt>Stops</dt><dd>${STOPS_LABELS[d.flights_status.flight_stops] || 'Unknown'}</dd>
        <dt>Avg travel time</dt><dd>${d.flights_status.travel_time_from_london || 'Not researched'}</dd>
        <dt>Onward transfer</dt><dd>${d.flights_status.onward_transfer || 'Not researched'}</dd>
        <dt>Alliance</dt><dd>${SKYTEAM_LABELS[d.flights_status.virgin_skyteam]} (${d.flights_status.airlines})</dd>
        <dt>Gold benefits</dt><dd>${d.flights_status.gold_benefits}</dd>
        <dt>Routing</dt><dd>${d.flights_status.routing_from_london}</dd>
        <dt>Flights cost</dt><dd>${d.costs.flights_from_london}</dd>
        <dt>Visa &amp; entry</dt><dd>${d.flights_status.visa_entry}</dd>
      </dl>
    </div>

    <div class="detail-section">
      <h3>Sub-Destinations (Micro-Regions)</h3>
      ${subs || '<p style="color:var(--muted)">None listed yet.</p>'}
    </div>

    <div class="detail-section">
      <h3>Beach + Activity Pairings</h3>
      <ul class="pairing-list">${pairings}</ul>
    </div>

    <div class="detail-section">
      <h3>Costs &amp; Dining</h3>
      <dl class="kv">
        <dt>Hotels (nightly)</dt><dd>${d.costs.hotel_nightly}</dd>
        <dt>Eating out</dt><dd>${d.costs.eating_out}</dd>
        <dt>Daily budget</dt><dd>${d.costs.daily_budget}</dd>
        <dt>vs Zanzibar</dt><dd>${d.costs.vs_zanzibar}</dd>
        <dt>Local restaurants</dt><dd>${d.food_dining.local_restaurant_scene} — ${d.food_dining.notes}</dd>
      </dl>
    </div>

    <div class="detail-section">
      <h3>${ICONS.wine} Alcohol &amp; Wine</h3>
      <dl class="kv">
        <dt>Good cheap wine</dt><dd>${d.alcohol_wine.good_cheap_wine}</dd>
        <dt>Availability</dt><dd>${d.alcohol_wine.availability}</dd>
        <dt>Beer price</dt><dd>${d.alcohol_wine.beer_price}</dd>
        <dt>Wine price</dt><dd>${d.alcohol_wine.wine_price}</dd>
        <dt>Notes</dt><dd>${d.alcohol_wine.notes}</dd>
      </dl>
    </div>

    <div class="detail-section">
      <h3>${ICONS.waves} Ocean, Snorkelling &amp; Sights</h3>
      <dl class="kv">
        <dt>Snorkelling</dt><dd>${d.ocean_activities.snorkelling_quality} — ${d.ocean_activities.snorkelling_notes}</dd>
        <dt>Other attractions</dt><dd>${d.ocean_activities.other_attractions}</dd>
      </dl>
    </div>

    <div class="detail-section">
      <h3>${ICONS.shield} Nut Allergy (Peanuts &amp; Tree Nuts)</h3>
      <dl class="kv">
        <dt>Overall risk</dt><dd><strong>${d.nut_allergy.risk_level.toUpperCase()}</strong></dd>
        <dt>Peanut risk</dt><dd>${d.nut_allergy.peanut_risk}</dd>
        <dt>Tree nut risk</dt><dd>${d.nut_allergy.tree_nut_risk}</dd>
        <dt>Notes</dt><dd>${d.nut_allergy.notes}</dd>
      </dl>
    </div>

    <div class="detail-section">
      <h3>Safety &amp; Logistics</h3>
      <dl class="kv">
        <dt>Safety</dt><dd>${d.safety_logistics.safety_notes}</dd>
        <dt>Infrastructure</dt><dd>${d.safety_logistics.infrastructure}</dd>
      </dl>
    </div>

    <div class="detail-section">
      <h3>Open Research Gaps</h3>
      <ul class="gap-list">${gaps}</ul>
    </div>
  `;

  document.querySelectorAll('#climateList .climate-row, .chart-hit').forEach(el => {
    el.addEventListener('click', () => showClimateMonthDetail(d, Number(el.dataset.cmonth)));
  });
  const initM = focusMonth != null ? focusMonth : (selectedMonth !== 'all' ? Number(selectedMonth) : null);
  if (initM != null) {
    showClimateMonthDetail(d, initM);
  }

  document.getElementById('drawerBackdrop').hidden = false;
  document.getElementById('detailDrawer').hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeDrawer() {
  document.getElementById('drawerBackdrop').hidden = true;
  document.getElementById('detailDrawer').hidden = true;
  document.body.style.overflow = '';
}

function bindEvents() {
  ['searchInput', 'statusFilter', 'stopsFilter', 'wineFilter', 'skyteamFilter', 'allergyFilter'].forEach(id => {
    document.getElementById(id).addEventListener('input', render);
    document.getElementById(id).addEventListener('change', render);
  });

  document.getElementById('monthFilter').addEventListener('change', e => {
    selectedMonth = e.target.value;
    render();
  });

  document.getElementById('sortSelect').addEventListener('change', e => {
    const [k, dir] = e.target.value.split(':');
    sortKey = k;
    sortAsc = dir === 'asc';
    render();
  });

  document.getElementById('hideDiscountedChip').addEventListener('click', e => {
    hideDiscounted = !hideDiscounted;
    e.currentTarget.setAttribute('aria-pressed', String(hideDiscounted));
    render();
  });

  document.getElementById('viewListBtn').addEventListener('click', () => setView('list'));
  document.getElementById('viewMapBtn').addEventListener('click', () => setView('map'));
  document.getElementById('viewYearBtn').addEventListener('click', () => setView('year'));

  document.getElementById('resetFilters').addEventListener('click', () => {
    document.getElementById('searchInput').value = '';
    ['monthFilter', 'statusFilter', 'stopsFilter', 'wineFilter', 'skyteamFilter', 'allergyFilter'].forEach(id => {
      document.getElementById(id).value = 'all';
    });
    selectedMonth = 'all';
    hideDiscounted = false;
    document.getElementById('hideDiscountedChip').setAttribute('aria-pressed', 'false');
    render();
  });

  document.querySelectorAll('th[data-sort]').forEach(th => {
    th.addEventListener('click', () => {
      const k = th.dataset.sort;
      if (sortKey === k) sortAsc = !sortAsc;
      else { sortKey = k; sortAsc = true; }
      render();
    });
  });

  document.getElementById('closeDrawer').addEventListener('click', closeDrawer);
  document.getElementById('drawerBackdrop').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });
}

init();
