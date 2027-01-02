# Agent & Research Instructions (`AGENTS.md`)

Use this file whenever adding destinations, filling research gaps, or updating rankings.

## 1. Traveller Profile & Hard Constraints

- **Origin:** London, UK (LHR / LGW).
- **Travel time & stops:** Prefer **direct or 1-stop flights** from London. An additional short domestic flight, light aircraft hop, or ferry to reach the final island/base is fine, as long as the total door-to-door journey is reasonable. Always record `travel_time_from_london`, `flight_stops`, and `onward_transfer`.
- **Party:** Married couple (late 30s), enjoys long walks, beaches, countryside, local culture, and independent exploration.
- **Reference trips loved:**
  - **Zanzibar (Dec 2026):** Based in **Jambiani** (loved the warm people, Swahili culture, unbuilt/less touristy feel, quiet beaches) + Stone Town. *Note:* Jambiani is very different from Nungwi — always break destinations down into **micro-destinations / sub-regions**.
  - **Azores (São Miguel):** Loved volcanic scenery, green walking country, hot springs, and slow pace.
- **Budget goal:** Lower total trip cost and cheaper hotels than Zanzibar (Zanzibar was slightly more than desired).
- **Trip style:** Usually wants a **mix of beach + activity** (e.g. city, safari, volcano, hiking, cultural town).
- **Airline status:** **Virgin Atlantic Flying Club Gold** (SkyTeam Elite Plus).
  - Direct Virgin routes + SkyTeam partners (Air France, KLM, Delta, Kenya Airways, Garuda Indonesia, Vietnam Airlines, Saudia, Korean Air, etc.) + non-alliance partners (IndiGo earn-only, Air New Zealand, ANA, LATAM, South African Airways).
  - Always note whether Gold benefits (lounge access, priority check-in/boarding, extra bag, tier/Virgin points) apply on the realistic routing from London.
- **Food & Drink:**
  - Strong preference for a **good local, non-hotel restaurant scene**.
  - **Alcohol & wine:** Easy, affordable alcohol and **easy access to good cheap wine** are major pluses. Flag Muslim-majority licensing rules, high import taxes, or Ramadan restrictions.
- **Medical / Allergy (CRITICAL):**
  - **Severe allergy to BOTH peanuts AND tree nuts.**
  - Never assume a destination is safe. Always separate **peanut risk** vs **tree nut risk** (e.g. almonds in Portuguese sweets, candlenut/kemiri and peanut sauce in Indonesia, peanut oil/garnishes in Vietnam/SE Asia).
  - Note EU/local allergen labelling laws, language barriers, and proximity to emergency medical care.

## 2. Data Model & Anti-Truncation Editing Rules

- **One file per destination:** Destination data lives in `data/destinations/<id>.json` (~4–6 KB each) and is registered in `data/index.json` (~1 KB). Every destination file must conform to `data/schema.json`.
- **NEVER edit or rewrite the legacy monolithic `data/destinations.json`.** It is too large for connector file-read tools and risks truncation. Only create or update individual files in `data/destinations/<id>.json` and update `data/index.json` when adding a new destination.
- **Never delete discounted destinations.** Keep them with `"status": "discounted"` so the rationale for ruling them out is preserved.
- **Be honest about gaps.** If a field has not been researched or verified, set it to `"Not researched"` (or `"unknown"` for enums) and list the missing item in the destination's `gaps` array.
- **Micro-destinations matter.** Populate `sub_destinations` with distinct towns/islands/coasts and contrast their vibes (like Jambiani vs Nungwi).
- **Seasons, monthly climate & cultural calendar.** Always check:
  - `weather_seasons.monthly_climate`: 12-item array (`month` 1–12) with `high_c`, `low_c`, `rain_mm`, `rain_days`, `sea_c` (optional), `season` (`high`, `shoulder`, `low`, `avoid`), and optional `note` (e.g. Ramadan, trade winds, whales).
  - High vs low/shoulder seasons (weather + price).
  - Cyclone, monsoon, or trade-wind windows.
  - Religious/cultural events that affect alcohol, dining, or crowds (especially **Ramadan 2027**, expected roughly mid-February to mid-March 2027; Carnival; local holidays).

## 3. Workflow for Agents

1. Read `data/index.json` to see existing destination IDs, then read only the specific `data/destinations/<id>.json` file(s) you need to edit.
2. Research missing fields using current, reputable sources (official travel advisories like FCDO, airline route maps, climate normals, recent 2026–2027 hotel/restaurant pricing).
3. Update `data/destinations/<id>.json` (and append the new `id` to `data/index.json` if adding a new destination), remove resolved items from `gaps`, update `last_updated` (YYYY-MM-DD), and adjust `rank` if warranted.
4. Keep `index.html`, `styles.css`, and `app.js` zero-build (vanilla HTML/CSS/JS) so GitHub Pages deploys directly from `main`.
5. Every push/PR is automatically checked by `.github/workflows/validate.yml` (JSON validity, required keys, anti-truncation guards, and `node --check app.js`).
