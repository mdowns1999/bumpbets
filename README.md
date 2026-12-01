# Bump Bets

A mobile-first gender-reveal party game. Guests guess what actually happened for
11 old wives' tales, make a final girl/boy bet, then see their score, a
leaderboard and a live reveal when the host presses **Reveal**.

This repo is the frontend (Vite + React 19 + MUI 9 + react-router 8). The API
lives in the separate `bumpbets-api` repo; the two talk only over HTTP through
`VITE_API_URL`.

> **Secrets rule:** the baby's gender and the answer key never live in this repo.
> Every `VITE_*` value is compiled into the public bundle, and `VITE_API_URL` is
> the only one this app reads.

## Run it

```sh
npm install
cp .env.example .env      # VITE_API_URL=/api → Vite proxies /api to http://localhost:3000
npm run dev               # → http://localhost:5173/bumpbets/
```

The app lives under `/bumpbets/` everywhere (dev, preview and GitHub Pages).

### Without the API: mock mode (dev only)

Open `http://localhost:5173/bumpbets/?mock=1`. An in-browser fake API (`src/api/mockServer.js`)
answers every endpoint with the real response shapes and error codes, seeded with
8 fake guests. It invents its own random answer key and gender, so nothing real is
involved. State is kept in localStorage, so an `/admin` tab and a `/results` tab
share one event.

| URL flag | Effect |
| --- | --- |
| `?mock=1` | mocks on (remembered until `?mock=0`) |
| `?mock=slow` | `/health` takes 4 s, to show the "warming up" notice |
| `?mock=down` | every call fails like an unreachable server |
| `?mock=0` | back to the real API |

Mock admin key: anything except `wrong` (which returns 401).
By default the mock invents a random answer key and gender and shows no reveal video.
To test with the real ones, create `src/api/mock.local.js` (format in the comment at the
top of `src/api/mockServer.js`). It's git-ignored on purpose, because this repo is public.
The mock code is behind `import.meta.env.DEV` and is not in `npm run build` output.

## Routes

| Route | Screen |
| --- | --- |
| `/` | Welcome: name entry, or "See my results" for a returning guest |
| `/quiz` | 11 tales → gut guess → review & submit |
| `/results` | Score, right/wrong per tale, tale tally, crowd split, top 10 |
| `/reveal` | The timed reveal (opens on its own from `/results`) |
| `/board` | TV/projector view: QR to join, crowd split, live top 10, full-screen reveal |
| `/admin` | Host panel: close / reveal / reopen, delete a player, reset all |

## Scripts

- `npm run dev`: dev server with the `/api` proxy
- `npm run build`: production build into `dist/`
- `npm run lint`: ESLint
- `npm run preview`: serve `dist/` locally
- `npm run deploy`: build, then publish `dist/` to the `gh-pages` branch

## Deploy (GitHub Pages)

Live at **https://mdowns1999.github.io/bumpbets/** (same setup as RouteScout).

```sh
npm run deploy
```

- `predeploy` runs `npm run build`; `gh-pages` pushes `dist/` to the `gh-pages`
  branch (with `.nojekyll`). In the repo's Settings → Pages, the source is
  "Deploy from a branch" → `gh-pages` / root.
- The build reads `VITE_API_URL` from `.env.production`
  (`https://bumpbets-api.onrender.com/api`). It's baked in at build time, so a new
  API URL needs a redeploy.
- GitHub Pages has no rewrite rules, so the build copies `index.html` to `404.html`.
  Refreshing `/bumpbets/results` (or any route) loads the app instead of GitHub's 404.
- The API's `CORS_ORIGIN` must include `https://mdowns1999.github.io` (the origin only,
  no `/bumpbets`).
