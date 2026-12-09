# ARAL ECO-CULTURE

Digital Ecological & Cultural Tourism Guide — pilot region **Nukus – Moynaq** (Karakalpakstan).

Static website (HTML + CSS + JavaScript). No build step, no server. Languages: Uzbek, Russian, English.

## What is inside
| Feature | Where |
|---|---|
| Aral History (real 1960 shoreline map + then/now slider 1960 → 2026) | `#history` |
| Karakalpak Culture | `#culture` |
| Local Stories (samples, anonymous) | `#voice` |
| Interactive Map (Leaflet + OpenStreetMap, filters, 1960 shoreline layer, Google Maps links) | `#map` |
| Self-Guided Travel Planner (1 day / 2 days / your own plan, timetable, distances) | `#planner` |
| Tour Operators (contacts — add only verified companies) | `#operators` |
| Eco Travel Guide (rules, safety, packing list) | `#eco` |
| QR code + feedback button | `#share` |

## Files
```
index.html            page structure
css/style.css         design (dark teal theme)
js/data.js            PLACES, routes, distances, tour operators, config, traced outlines
js/i18n.js            all texts in uz / ru / en
js/app.js             map, planner, slider, QR, language switch
js/vendor/            Leaflet 1.9.4 and qrcode-generator (included, no CDN needed)
images/hero.jpg       main photo (Moynaq ship graveyard)
images/aral-map-1960.jpg   map with the red 1960 shoreline
```

## Publish on GitHub Pages
1. Copy everything in this folder into your repository (replace the old `index.html` and `images/`).
2. Commit and push.
3. Repository → **Settings → Pages** → Source: *Deploy from a branch* → Branch: `main`, folder `/ (root)` → Save.
4. Open `https://<your-name>.github.io/aral-eco-culture/` — the QR code on the page now points to this address.

Test locally: run `python3 -m http.server` in this folder and open http://localhost:8000.

## Things to edit (all in `js/data.js`)
- `CONFIG.FORM_URL` — your Google Form link (shows a "Leave feedback" button).
- `PLACES` — add places: `id, cat (museum|history|stop|nature), lat, lng, dwell (minutes), name{ru,uz,en}, desc{ru,uz,en}`; add the id to `ORDER`.
- `LEGS` — real road distances between places (km). Missing pairs are estimated.
- `PRESETS` — ready-made trips.
- `OPERATORS` — verified tour operators (name, phone, telegram, url, langs, note).

Text changes: `js/i18n.js`. The slider years: `js/app.js` → search `1960 + Math.round`.

## IMPORTANT — verify before publishing
Coordinates, distances and opening hours are **approximate**. Check every place and road on site / with official sources, and credit the photographer of `hero.jpg`. Map data © OpenStreetMap contributors.
