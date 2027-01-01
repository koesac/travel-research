let DATA = null;
let sortKey = 'rank';
let sortAsc = true;
let hideDiscounted = false;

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
  none: 'None',
  unknown: 'Unknown'
};

const STOPS_LABELS = {
  direct: 'Direct',
  '1_stop': '1 stop',
  '2_plus_stops': '2+ stops',
  unknown: 'Unknown'
};

async function init() {
  const res = await fetch('data/destinations.json');
  DATA = await res.json();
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
    if (sortKey === 'gaps') {
      return sortAsc ? a.gaps.length - b.gaps.length : b.gaps.length - a.gaps.length;
    }
    let va = a[sortKey], vb = b[sortKey];
    if (typeof va === 'string') return sortAsc ? va.localeCompare(vb) : vb.localeCompare(va);
    return sortAsc ? va - vb : vb - va;
  });
}

function pillClass(val, goodVals, badVals) {
  if (goodVals.includes(val)) return 'pill-green';
  if (badVals.includes(val)) return 'pill-red';
  if (val === 'unknown' || val === 'none') return 'pill-muted';
  return 'pill-amber';
}

function updateFilterHighlights() {
  const selects = ['statusFilter', 'stopsFilter', 'wineFilter', 'skyteamFilter', 'allergyFilter'];
  let anyActive = hideDiscounted || document.getElementById('searchInput').value.trim() !== '';
  selects.forEach(id => {
    const el = document.getElementById(id);
    const active = el.value !== 'all';
    el.classList.toggle('is-active', active);
    if (active) anyActive = true;
  });
  document.getElementById('resetFilters').hidden = !anyActive;
}

function render() {
  updateFilterHighlights();
  const rows = getFiltered();
  document.getElementById('resultCount').textContent = `${rows.length}/${DATA.destinations.length}`;
  document.getElementById('emptyState').hidden = rows.length > 0;

  // Desktop table
  const tbody = document.getElementById('tableBody');
  tbody.innerHTML = rows.map(d => `
    <tr class="${d.status === 'discounted' ? 'is-discounted' : ''}" data-id="${d.id}">
      <td><strong>${d.rank}</strong></td>
      <td>
        <div class="dest-name">${d.name}</div>
        <div class="dest-region">${d.country} &middot; ${d.region}</div>
      </td>
      <td><span class="badge b-${d.status}">${STATUS_LABELS[d.status] || d.status}</span></td>
      <td>
        <span class="${pillClass(d.flights_status.flight_stops, ['direct'], ['2_plus_stops'])}">${STOPS_LABELS[d.flights_status.flight_stops] || 'Unknown'}</span><br>
        <span class="dest-region">${d.flights_status.travel_time_from_london || 'Not researched'}</span>
      </td>
      <td>${d.costs.hotel_nightly}</td>
      <td><span class="${pillClass(d.alcohol_wine.good_cheap_wine, ['yes'], ['no'])}">${d.alcohol_wine.good_cheap_wine.toUpperCase()}</span><br><span class="dest-region">${d.alcohol_wine.wine_price}</span></td>
      <td><span class="${pillClass(d.flights_status.virgin_skyteam, ['direct_virgin', 'skyteam_partner'], [])}">${SKYTEAM_LABELS[d.flights_status.virgin_skyteam]}</span></td>
      <td><span class="${pillClass(d.ocean_activities.snorkelling_quality, ['excellent', 'good'], ['limited'])}">${d.ocean_activities.snorkelling_quality}</span></td>
      <td><span class="${pillClass(d.nut_allergy.risk_level, ['low'], ['high'])}">${d.nut_allergy.risk_level.toUpperCase()}</span></td>
      <td>${d.weather_seasons.best_months}</td>
      <td>${d.gaps.length}</td>
    </tr>
  `).join('');

  // Mobile cards
  const mobile = document.getElementById('mobileView');
  mobile.innerHTML = rows.map(d => `
    <article class="dest-card ${d.status === 'discounted' ? 'is-discounted' : ''}" data-id="${d.id}">
      <div class="card-top">
        <div>
          <div class="card-title"><span class="card-rank">#${d.rank}</span>${d.name}</div>
          <div class="card-sub">${d.country} &middot; ${d.region}</div>
        </div>
        <span class="badge b-${d.status}">${STATUS_LABELS[d.status] || d.status}</span>
      </div>
      <div class="card-grid">
        <div class="card-metric">
          <span class="card-label">From London</span>
          <span class="card-val"><span class="${pillClass(d.flights_status.flight_stops, ['direct'], ['2_plus_stops'])}">${STOPS_LABELS[d.flights_status.flight_stops]}</span> · ${d.flights_status.travel_time_from_london}</span>
        </div>
        <div class="card-metric">
          <span class="card-label">Virgin / SkyTeam</span>
          <span class="card-val ${pillClass(d.flights_status.virgin_skyteam, ['direct_virgin', 'skyteam_partner'], [])}">${SKYTEAM_LABELS[d.flights_status.virgin_skyteam]}</span>
        </div>
        <div class="card-metric">
          <span class="card-label">Wine</span>
          <span class="card-val"><span class="${pillClass(d.alcohol_wine.good_cheap_wine, ['yes'], ['no'])}">${d.alcohol_wine.good_cheap_wine.toUpperCase()}</span></span>
        </div>
        <div class="card-metric">
          <span class="card-label">Nut Allergy</span>
          <span class="card-val ${pillClass(d.nut_allergy.risk_level, ['low'], ['high'])}">${d.nut_allergy.risk_level.toUpperCase()}</span>
        </div>
        <div class="card-metric">
          <span class="card-label">Snorkelling</span>
          <span class="card-val ${pillClass(d.ocean_activities.snorkelling_quality, ['excellent', 'good'], ['limited'])}">${d.ocean_activities.snorkelling_quality}</span>
        </div>
        <div class="card-metric">
          <span class="card-label">Best Months</span>
          <span class="card-val">${d.weather_seasons.best_months}</span>
        </div>
      </div>
    </article>
  `).join('');

  document.querySelectorAll('#tableBody tr, #mobileView .dest-card').forEach(el => {
    el.addEventListener('click', () => openDrawer(el.dataset.id));
  });
}

function openDrawer(id) {
  const d = DATA.destinations.find(x => x.id === id);
  if (!d) return;

  const statusEl = document.getElementById('drawerStatus');
  statusEl.className = `badge b-${d.status}`;
  statusEl.textContent = `#${d.rank} · ${STATUS_LABELS[d.status] || d.status}`;
  document.getElementById('drawerTitle').textContent = d.name;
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
      <h3>Sub-Destinations (Micro-Regions)</h3>
      ${subs || '<p class="pill-muted">None listed yet.</p>'}
    </div>

    <div class="detail-section">
      <h3>Beach + Activity Pairings</h3>
      <ul class="pairing-list">${pairings}</ul>
    </div>

    <div class="detail-section">
      <h3>Virgin Atlantic Gold &amp; Travel from London</h3>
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
      <h3>Alcohol &amp; Wine</h3>
      <dl class="kv">
        <dt>Good cheap wine</dt><dd>${d.alcohol_wine.good_cheap_wine}</dd>
        <dt>Availability</dt><dd>${d.alcohol_wine.availability}</dd>
        <dt>Beer price</dt><dd>${d.alcohol_wine.beer_price}</dd>
        <dt>Wine price</dt><dd>${d.alcohol_wine.wine_price}</dd>
        <dt>Notes</dt><dd>${d.alcohol_wine.notes}</dd>
      </dl>
    </div>

    <div class="detail-section">
      <h3>Ocean, Snorkelling &amp; Sights</h3>
      <dl class="kv">
        <dt>Snorkelling</dt><dd>${d.ocean_activities.snorkelling_quality} — ${d.ocean_activities.snorkelling_notes}</dd>
        <dt>Other attractions</dt><dd>${d.ocean_activities.other_attractions}</dd>
      </dl>
    </div>

    <div class="detail-section">
      <h3>Nut Allergy (Peanuts &amp; Tree Nuts)</h3>
      <dl class="kv">
        <dt>Overall risk</dt><dd><strong>${d.nut_allergy.risk_level.toUpperCase()}</strong></dd>
        <dt>Peanut risk</dt><dd>${d.nut_allergy.peanut_risk}</dd>
        <dt>Tree nut risk</dt><dd>${d.nut_allergy.tree_nut_risk}</dd>
        <dt>Notes</dt><dd>${d.nut_allergy.notes}</dd>
      </dl>
    </div>

    <div class="detail-section">
      <h3>Weather, Seasons &amp; Cultural Calendar</h3>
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

  document.getElementById('resetFilters').addEventListener('click', () => {
    document.getElementById('searchInput').value = '';
    ['statusFilter', 'stopsFilter', 'wineFilter', 'skyteamFilter', 'allergyFilter'].forEach(id => {
      document.getElementById(id).value = 'all';
    });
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
