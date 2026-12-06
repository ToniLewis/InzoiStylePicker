# Zoi Wardrobe Tagger
Static site, no build step. Plain ES modules.

## Layout
- `data/rules.json` – all tweakable rules (thresholds, style weights, patterns, combos, scoring). Edit this to patch behavior.
- `src/color.js` – hex to HSL and color buckets
- `src/suggest.js` – tag suggestions
- `src/combo.js` – outfit combo scoring
- `src/store.js` – save, CSV export, import validation
- `src/log.js` – on-page debug panel
- `src/main.js` – UI wiring
- `tests/color.test.mjs` – run with `node tests/color.test.mjs`

## Local run
`python -m http.server 8000` then open http://localhost:8000 (modules need http, not file://).

## Render
New > Static Site, connect the repo, Build Command blank, Publish Directory `.`
