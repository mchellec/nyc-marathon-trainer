# Michelle · NYC Marathon Trainer

Interactive training plan for **Michelle Chou**’s TCS New York City Marathon (Sunday, November 1, 2026).

Track every planned workout through race day, tick off status (`planned` → `done` → `partial` → `skipped`), log ad-hoc runs, and see weekly mileage progress — all local-first in the browser (no backend).

Built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Recharts**.

## Honest plan framing

Starting from under ~15 mpw in mid-August, this is an aggressive but careful ~11-week ramp:

- Start ~10–12 mpw, cutback every 3rd–4th week
- Peak long run ~16–18 mi (not a full 20)
- Peak weekly mileage ~35–40 mpw max
- Taper into race day (26.2)

Seed data lives in [`data/plan.json`](./data/plan.json).

## Features

- **Dashboard** — race countdown, this week’s miles (planned vs done), plan progress %, weekly chart, upcoming workouts
- **Plan** — week-by-week / day-by-day calendar; one-tap status cycling; log actual miles on a workout
- **Log** — ad-hoc runs (date, miles, optional duration / effort / notes); optionally complete the planned workout for that day
- **Settings** — athlete/race info + **Reset plan data** for demos
- **Persistence** — `localStorage` (zero env vars, zero backend)

## Run locally (≈2 minutes)

Requires Node.js 20+.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Other scripts:

```bash
npm run build   # production build
npm run start   # serve the production build
npm run lint    # eslint
```

### Environment variables

None. The app is fully client-persisted.

## Deploy to Vercel (under 10 minutes)

1. Push this repo to GitHub (already set up if you’re reviewing the PR).
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Framework Preset: **Next.js** (auto-detected).
4. Leave **Root Directory** as `.` — no env vars needed.
5. Click **Deploy**.

Or with the Vercel CLI:

```bash
npx vercel
```

Follow the prompts; accept defaults. For production:

```bash
npx vercel --prod
```

## Main screens

| Screen | What you’ll see |
| --- | --- |
| **Home** | Brand-forward header for Michelle, race countdown, mileage stats, Recharts weekly bar chart, upcoming workouts |
| **Plan** | Horizontal week picker (W1–W11), day list with type/status, tap to cycle completion |
| **Log** | Form to save runs; can link to today’s planned workout |
| **Settings** | Race metadata + reset local data |

## Project structure

```
data/plan.json          # Seed workouts through race day
src/app/                # App Router pages (Home, Plan, Log, Settings)
src/components/         # UI (nav, workout rows, chart, dialogs)
src/context/            # PlanProvider + localStorage sync
src/lib/                # types, storage, stats, dates
```

## License

Private training tool — use freely for Michelle’s marathon prep.
