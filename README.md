# Decision Tower — Water Operations Dashboard

An interactive data dashboard for a water-utility operations "decision tower", built as a 1920 × 1080 command-center screen. It visualizes the full water value chain across Saudi Arabia — production, transmission, storage, distribution, collection, treatment and reuse — on a geographic map with live-style KPI cards, charts and drill-down panels.

![Dashboard preview](docs/preview.jpg)

## Highlights

- **Overview** — network-wide KPIs, high-priority alert, facility map and value-chain flow
- **Business pages** — Production, Transmission, Storage, Distribution, Collection, Treatment and Reuse, each with its own map layer, filters and detail views
- **Interactions** — date-range filtering, map zoom, facility popups, tooltips, chart hover states and CSV export
- **Implementation** — vanilla HTML, CSS and JavaScript; no build step or framework dependencies

## Run locally

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. The layout is designed for a 1920 × 1080 viewport.

## Project structure

```
index.html      Main dashboard shell
styles.css      Shared design system and layout
*.js            Page-specific data, charts and interaction logic
assets/         Maps, icons, markers and facility imagery
docs/           Page documentation and preview image
```

## Live demo

<!-- PAGES_URL -->
https://haleydesign.github.io/BI/

---

Built as a portfolio case study. Design references and handoff notes are kept in `docs/` and the root Markdown files.
