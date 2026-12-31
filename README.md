# Travel Research — Next Holiday Planning (2027+)

A structured, data-driven static site (GitHub Pages ready) for researching, comparing, and narrowing down holiday destinations.

## Live Site (GitHub Pages)

1. Go to **Settings → Pages** in `koesac/travel-research`.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Select branch `main` and folder `/ (root)`, then click **Save**.
4. The site will be live at `https://koesac.github.io/travel-research/`.

## Project Structure

- `index.html`, `styles.css`, `app.js` — Zero-build static web app (summary table, filters, sorting, per-destination detail drawer/view, and research gap tracker).
- `data/destinations.json` — Single source of truth for all 21 destinations (ranked, including discounted options), structured by criteria, sub-destinations, pairings, weather/seasons, festivals/Ramadan, Virgin Atlantic Gold / SkyTeam routing, wine/alcohol, snorkelling, and peanut + tree nut allergy risk.
- `data/schema.json` — JSON Schema for validating and extending `data/destinations.json`.
- `AGENTS.md` — Detailed instructions for AI agents and contributors on traveller constraints, research standards, and how to fill gaps or add destinations.

## Local Preview

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.
