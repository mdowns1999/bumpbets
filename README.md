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
npm run dev
```

### Without the API: mock mode (dev only)

Open `http://localhost:5173/?mock=1`. An in-browser fake API (`src/api/mockServer.js`)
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
The mock code is behind `import.meta.env.DEV` and is not in `npm run build` output.

## Routes

| Route | Screen |
| --- | --- |
| `/` | Welcome: name entry, or "See my results" for a returning guest |
| `/quiz` | 11 tales → gut guess → review & submit |
| `/results` | Score, ✅/❌ per tale, tale tally, crowd split, top 10 |
| `/reveal` | The timed reveal (opens on its own from `/results`) |
| `/board` | TV/projector view: QR to join, crowd split, live top 10, full-screen reveal |
| `/admin` | Host panel: close / reveal / reopen, delete a player, reset all |

## Scripts

- `npm run dev`: dev server with the `/api` proxy
- `npm run build`: production build into `dist/`
- `npm run lint`: ESLint
- `npm run preview`: serve `dist/` locally

## Deploy (Render Static Site)

`render.yaml` describes the static site: `npm ci && npm run build`, publish `dist`,
rewrite `/*` → `/index.html`, and `VITE_API_URL=https://bumpbets-api.onrender.com/api`.
`VITE_*` values are baked in at build time, so changing the API URL needs a redeploy.
Add the static site's URL to the API's `CORS_ORIGIN`.
