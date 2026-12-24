# Valdoria — The Long Mandate (Alpha 0.1)

A single-screen, portrait-first political survival story game. Govern the fictional Republic of Valdoria entirely through character and crisis cards; survive elections, unrest, military disloyalty, economic failure and environmental collapse.

## Play

Open `index.html` in a browser (or serve this directory as a static website). For development, run `python3 -m http.server 8000` and browse to `http://localhost:8000`. Because the game uses ES modules, use a local static server rather than relying on `file://` support.

## What's included

- A responsive dark editorial card UI with five animated status indicators.
- 30 data-driven story cards, including an opening, 10+ recurring speakers, branching choices, prerequisite-based follow-ups and delayed consequences.
- Four-year elections; coup, economic, environmental, stability and popularity failure conditions.
- Optional per-card **Intelligence Briefing** reveals immediate numeric impacts before choosing. Alpha 0.1 simulates the ad; **there is no real advertising network**.
- Autosave in browser localStorage, and a new-presidency action.

## Architecture

No build tooling required. `index.html` and `styles.css` are the interface; `src/story.js` defines cards; `src/main.js` handles choices, rendering and saves. No map, cabinet screens, or management trees.

## Limitations / future work

Portrait art is currently an original CSS/SVG stylized stand-in, not finished character illustration. Narrative balancing, more complex longitudinal arcs, true election campaigns, accessibility testing, real ad consent / reward verification, and hosting / native packaging remain future work.

This is an experimental alpha; gameplay data and difficulty will change.
