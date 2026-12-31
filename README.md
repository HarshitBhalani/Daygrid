# Focus 2027 — Your 2027 on One Page

A calm, privacy-first, mobile-responsive **2027 Planner PWA** built with React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, and Zustand.

Every visitor starts with a **100% clean, private planner** saved locally on their own device (`localStorage`) — no accounts, no tracking, no pre-filled dummy data.

## Features
- **Today (3 min/day):** Live sky hero, daily habits with cues, streak tracking & 7-day matrix, Top 3 priorities (`Pull from goals`), Water / Sleep / Training / Reading trackers, and `Close the day` sunrise ritual.
- **Week (10 min/Sunday):** Time-block calendar with category totals (`Work`, `Health`, `People`, `Life`, `Meeting`), drag & drop / mobile touch hold-to-move, `Undo`, `Copy last week`, and read-only `.ics` calendar import.
- **Vision:** Illustrated SVG goal posters, scrolling Manifesting 2027 word marquee, interactive World Map (`Places`), animated fill-up Money Jars, and a sealed Letter to yourself (unlocks 31 Dec 2027).
- **Year (20 min/month):** 12-month planning grid, Dates that matter (optional one-tap India 2027 holidays, tax dates & long weekends), quarterly Roadmap, `27 things` checklist, Life Check sliders, and Monthly Check-in.
- **10 Sky Themes:** Instant live switching across Lime, Golden hour, Velvet, Terracotta, Porcelain, Midnight, Emerald, Amethyst, Rosewood, and Ink.
- **PWA + Selective Sound:** Installable on mobile & desktop (`Add to Home Screen`), offline-ready service worker, and calm Web Audio chimes triggered only on meaningful events (all habits done, hydration target, day close, reminders).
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
