# Agent & Research Instructions (`AGENTS.md`)

Read this before researching destinations or changing this zero-build travel comparison site.

## 1. Traveller Profile & Hard Constraints

- Origin: London, UK (LHR / LGW). Prefer direct or 1-stop flights. A short domestic flight, light aircraft hop, or ferry is acceptable if the total door-to-door journey is reasonable. Record `flights_status.travel_time_from_london`, `flight_stops`, and `onward_transfer`.
- Party: Married couple, late 30s; enjoys long walks, beaches, countryside, local culture, and independent exploration.
- Reference trips: Zanzibar (December 2026), especially Jambiani's warm people, Swahili culture, quiet beaches and less touristy feel, plus Stone Town; and Sao Miguel in the Azores for volcanic scenery, green walking country, hot springs and slow pace. Jambiani is not interchangeable with Nungwi: compare micro-destinations, not just countries.
- Budget goal: Lower total cost and cheaper hotels than Zanzibar, which was slightly more expensive than desired. Usually combine beach with activities such as a city, safari, volcano, hiking or cultural town.
- Airline status: Virgin Atlantic Flying Club Gold / SkyTeam Elite Plus. Investigate realistic Virgin, SkyTeam and relevant non-alliance partner routings. Verify current partnership and operating-carrier rules; do not assume earning points means lounge, baggage or other status benefits apply. Record lounge access, priority services, extra baggage, and tier/Virgin points separately where verified.
- Food: Strong preference for good local, non-hotel restaurants. Easy, affordable alcohol and good cheap wine are major pluses. Flag licensing, import taxes and Ramadan restrictions.
- Medical: Severe allergy to BOTH peanuts AND tree nuts. Never describe a destination as safe by assumption. Separate peanut and tree-nut risks, including sauces, oils, garnishes and ingredients such as candlenut/kemiri. Record allergen labelling, communication barriers, cross-contact concerns and proximity to emergency care. A low comparative risk rating is not a safety guarantee.

## 2. Data Model & Safe Editing

- Read `data/index.json`, then only the relevant `data/destinations/<id>.json` files. Each file contains one destination object; its `id` must match its filename and appear exactly once in the manifest. Use lowercase hyphenated IDs without path separators.
- NEVER rewrite `data/destinations.json` through connector tools: it is a legacy monolith vulnerable to truncated reads. Never replace any file using an incomplete read. If a read is truncated, stop and obtain the complete file through a suitable method.
- Do not rerun the legacy split utility after individual destination files have been edited: it can overwrite newer research with legacy data.
- Preserve unrelated fields and destinations. Never delete discounted destinations; retain `status: discounted` and their rationale. Avoid unrelated whole-file rewrites and ranking changes.
- Schema transition: `data/schema.json` currently describes the legacy `{meta, destinations}` wrapper. The destination object definition is at `properties.destinations.items`. Use that definition for individual destination validation; do not claim a standalone destination conforms to the schema root. Migrating the schema is a separate code change.
- Preserve JSON types. Use `Not researched` for unknown text and `unknown` only where the enum permits it. Never put these strings in numeric, object or array fields. Do not invent climate values or use zero to mean unknown. Omit optional unknown measurements; if required measurements are unavailable, omit that monthly record and explain the gap. Do not introduce null unless the schema and UI explicitly support it.
- Aim for 12 distinct monthly climate records, ordered January to December, with month numbers 1-12, numeric `high_c`, `low_c`, `rain_mm`, and a permitted `season` (`high`, `shoulder`, `low`, `avoid`). `rain_days`, `sea_c` and `note` are optional. Missing months must be listed in `gaps`; do not fabricate completeness.
- Update `data/index.json.last_updated` to the actual edit date (YYYY-MM-DD) when research data changes, including edits to an existing destination. This is manifest metadata, not an instruction to add an arbitrary destination-level date field.

## 3. Research Standards

- Use current, reputable sources: official travel advisories, entry authorities, airline rules and route information, climate normals and clearly dated accommodation/dining prices. Verify time-sensitive claims for the intended travel period.
- Research micro-regions, beach/activity pairings, high and shoulder seasons, rainfall, cyclones/monsoons/trade winds, and religious or cultural events affecting dining, alcohol or crowds. Verify Ramadan dates for the relevant year and locality rather than copying a fixed date range.
- Record source URLs, access dates and the claims they support in the PR description or commit message. Preserve any existing structured source fields. Do not invent a new source-data format without coordinating schema and UI changes.
- Distinguish verified facts, estimates and unresolved questions. State currency and pricing basis. Remove items from `gaps` only when genuinely resolved. Recheck safety, entry, airline benefits and allergy-related claims rather than treating older research as current.

## 4. Contribution & UI Checklist

1. Read the manifest, relevant destination files and applicable schema definition. Make the smallest complete change.
2. For additions, create the destination file and append its ID to the manifest. Preserve every existing ID.
3. Check `app.js` for the country in `COUNTRY_CODES`; add its mapping if needed. Flags use SVG images from flagcdn.com, not country-flag emoji.
4. Provide valid `coords` in Leaflet latitude/longitude order, or an appropriate `COORDS_FALLBACK` entry, so the destination appears on the map.
5. Keep vanilla HTML/CSS/JS and zero-build GitHub Pages deployment from `main`. Check List, Map and Year views, filters, drawer, climate display and mobile layout when affected.
6. Run `node --check app.js` after JavaScript edits. Check changed JSON parses, required fields and types, duplicate IDs, manifest/file agreement, and preservation of existing destinations.
7. Inspect `.github/workflows/validate.yml` before describing its guarantees. CI currently checks syntax, required top-level keys, missing listed files, duplicate manifest IDs, a minimum count and small-file size heuristics. It does NOT fully validate JSON Schema, detect every deletion, reject every unlisted file, or prove content was not truncated. Review the diff as well as CI.
8. In the PR or completion report, list changed files, sources and verification dates, checks actually run and their results, remaining gaps, and any deployment checks still pending. Never claim an unperformed test passed.
