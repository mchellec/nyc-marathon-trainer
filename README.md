# nyc-marathon-trainer

Interactive NYC Marathon training plan app — log runs, tick off workouts through Nov 1 2026.

Built with [Vite](https://vite.dev), React, and TypeScript. An 18-week training
block is generated automatically, counting down to the **2026 TCS NYC Marathon
on Sunday, November 1, 2026**. Progress (completed workouts and logged runs) is
saved to your browser via `localStorage` — no backend required.

## Features

- **18-week plan** with easy runs, tempo/interval sessions, long runs, cutback
  weeks, and a 3-week taper into race day.
- **Tick off workouts** week by week; the current week is highlighted.
- **Run log** — record date, distance, time, and notes; pace is computed for you.
- **Live stats** — countdown to race day, workouts completed, planned miles
  done, and total miles logged.

## Getting started

```bash
npm ci        # install dependencies
npm run dev   # start the dev server at http://localhost:5173
```

## Scripts

| Command         | Description                                  |
| --------------- | -------------------------------------------- |
| `npm run dev`   | Start the Vite dev server (port 5173).       |
| `npm run build` | Type-check and build for production (`dist`). |
| `npm run preview` | Preview the production build (port 4173).  |
| `npm run lint`  | Lint the codebase with oxlint.               |

## Cloud Agent environment

`.cursor/environment.json` configures the Cursor Cloud Agent environment: it runs
`npm ci` to install dependencies and starts `npm run dev` in a persistent
terminal so the app is ready to use.
