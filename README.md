# Daygrid — Your Year on One Page

A calm, privacy-first, mobile-responsive **Evergreen Planner PWA** built with React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Zustand, and `d3-geo`.

Every visitor starts with a **100% clean, private planner** saved locally on their own device (`localStorage`) — no accounts, no tracking, no pre-filled dummy data. Automatically rolls into every new year (including leap years).

## Features
- **Today (3 min/day):** Dynamic monthly sky hero, live `H:MM:SS` clock, **365 unique daily motivational quotes**, daily habits with cues, streak matrix, Top 3 priorities (`Pull from goals`), customizable Water / Sleep (`0–24h`) / Training (minutes + notes) / Reading (exact pages), and `Close the day` sunrise ritual.
- **Week (10 min/Sunday):** Full 24h scrollable calendar auto-centered on the current live hour, custom add/delete categories with color swatches, optional links & notes with block preview, drag & drop (including mobile long-press), `Undo`, `Copy last week`, and two-way `.ics` import/export for Google, Apple & Outlook.
- **Vision:** Illustrated SVG goal posters with searchable inline-create Life Areas, scrolling Manifesting word marquee, real interactive **3D World Globe + Flat Map** (`world-atlas` + `d3-geo` with country hover tooltips), animated Money Jars, and a sealed Letter to yourself.
- **Year (20 min/month):** 12 unique seasonal month cards, a **procedural botanical Consistency Tree** that grows from seed to full bloom across the year alongside a GitHub-style heatmap & milestone badges, Dates that matter, Roadmap + `My look back` + Monthly check-in, Life Check sliders, and customizable Rhythm shortcuts.
- **Power-User UX:** `Ctrl/Cmd + K` Command Palette + browser-safe `Alt` 2-second sequential chord shortcuts, 10 sky themes (plus Auto monthly wallpaper), 600ms delayed header tooltips, selective Web Audio chimes, and a calm PWA install/reminder modal.
- **Backup & Restore:** Export/import via `F27_` backup code or `.json` file.

## Local Development
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
npm run preview
```

## Deploy
Ready for one-click deploy on **Vercel** (`vercel.json` included) or **Netlify** (build command: `npm run build`, output directory: `dist`).
