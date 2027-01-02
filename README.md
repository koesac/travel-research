# Travel Research — Next Holiday Planning (2027+)

A structured, data-driven static site (GitHub Pages ready, zero-build) for researching, comparing, and narrowing down holiday destinations from London.

**Live site:** [koesac.github.io/travel-research](https://koesac.github.io/travel-research/)

## Features

- **Three views (`List | Map | Year`):**
  - **List:** Responsive desktop comparison table and mobile card view with search, sorting, month selector, and filters (status, flight stops, cheap wine, Virgin/SkyTeam, nut allergy risk, and discounted toggle).
  - **Map:** Interactive Leaflet + OpenStreetMap view with numbered pins coloured by status (or by season when a specific month is selected).
  - **Year:** 12-month climate matrix across all destinations (temperature, rainfall, and season) — click any month header to sort by best weather or any cell to open that month's detail.
- **Visual climate & detail drawer:** 12-month season/rainfall strips on every row and card, plus an interactive SVG annual combo chart (high/low/sea °C + rainfall bars) and collapsible 12-month breakdown inside each destination's detail drawer.
- **Cross-platform SVG flags:** Country flags rendered via `flagcdn.com` SVGs for consistent display on Windows, macOS, iOS, and Android.

## Project Structure

- `index.html`, `styles.css`, `app.js` — Zero-build vanilla HTML/CSS/JS web app deployed directly from `main` via GitHub Pages.
- `data/index.json` — Lightweight manifest listing all destination IDs and `last_updated` date.
- `data/destinations/<id>.json` — One small JSON file (~4–6 KB) per destination (ranked, including discounted options), structured by sub-destinations, pairings, 12-month climate/seasons, festivals/Ramadan, Virgin Atlantic Gold / SkyTeam routing, wine/alcohol, snorkelling, and peanut + tree nut allergy risk.
- `data/schema.json` — JSON Schema for validating destination files.
- `AGENTS.md` — Instructions for AI agents and contributors on traveller constraints, research standards, and anti-truncation editing rules (always edit individual `data/destinations/<id>.json` files, never a monolithic JSON).
- `.github/workflows/validate.yml` — Automated CI check on every push/PR that validates `app.js` syntax (`node --check`), JSON validity, required destination keys, manifest consistency, and guards against file truncation.
- `scripts/split_destinations.py` & `.github/workflows/split-destinations.yml` — Utility to split the legacy `data/destinations.json` into per-destination files.

## Local Preview

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.
