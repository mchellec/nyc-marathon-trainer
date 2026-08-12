import type { Workout, WorkoutType } from './types'

// NYC Marathon 2026 is Sunday, November 1, 2026.
export const RACE_DATE = '2026-11-01'
export const RACE_NAME = 'TCS NYC Marathon'
export const PLAN_WEEKS = 18

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

interface DayTemplate {
  type: WorkoutType
  title: string
  // planned distance; for tempo/speed this includes warmup + workout + cooldown
  distanceMi: number
  description: string
}

// Long-run progression across the 18-week block, including cutback weeks
// (4, 8, 12) and a 3-week taper (16, 17, 18 = race).
const LONG_RUN_MI = [8, 9, 10, 8, 11, 12, 13, 10, 14, 15, 16, 12, 17, 18, 20, 14, 12, 26.2]

// Midweek quality session distance (warmup + work + cooldown) per week.
const QUALITY_MI = [4, 4, 5, 4, 5, 6, 6, 5, 6, 7, 7, 6, 7, 7, 6, 5, 4, 0]

function buildWeek(week: number): DayTemplate[] {
  const isRaceWeek = week === PLAN_WEEKS
  const long = LONG_RUN_MI[week - 1]
  const quality = QUALITY_MI[week - 1]
  const easyShort = Math.max(3, Math.round(long * 0.4))
  const easyMid = Math.max(4, Math.round(long * 0.5))

  if (isRaceWeek) {
    return [
      { type: 'rest', title: 'Rest', distanceMi: 0, description: 'Stay off your legs and hydrate.' },
      { type: 'easy', title: 'Shakeout run', distanceMi: 3, description: 'Very easy 3 miles to stay loose.' },
      { type: 'rest', title: 'Rest', distanceMi: 0, description: 'Rest and carb-load begins.' },
      { type: 'easy', title: 'Shakeout run', distanceMi: 2, description: 'Easy 2 miles with a few strides.' },
      { type: 'rest', title: 'Rest', distanceMi: 0, description: 'Expo day — walk as little as possible.' },
      { type: 'cross', title: 'Gear check', distanceMi: 0, description: 'Lay out race kit. Early night.' },
      { type: 'race', title: `${RACE_NAME}`, distanceMi: 26.2, description: 'Race day! Trust your training.' },
    ]
  }

  return [
    { type: 'rest', title: 'Rest', distanceMi: 0, description: 'Full recovery day.' },
    { type: 'easy', title: 'Easy run', distanceMi: easyShort, description: `Conversational pace, ${easyShort} miles.` },
    {
      type: week % 2 === 0 ? 'tempo' : 'speed',
      title: week % 2 === 0 ? 'Tempo run' : 'Intervals',
      distanceMi: quality,
      description:
        week % 2 === 0
          ? `${quality} miles with the middle portion at comfortably-hard tempo pace.`
          : `${quality} miles including 400m/800m repeats at 5K effort with jog recoveries.`,
    },
    { type: 'easy', title: 'Easy run', distanceMi: easyMid, description: `Relaxed aerobic ${easyMid} miles.` },
    { type: 'cross', title: 'Cross-train', distanceMi: 0, description: 'Bike, swim, or strength — 30-45 min.' },
    { type: 'easy', title: 'Easy run', distanceMi: easyShort, description: `Shake out the legs, ${easyShort} miles.` },
    { type: 'long', title: 'Long run', distanceMi: long, description: `Build endurance — ${long} miles at an easy, steady effort.` },
  ]
}

function addDays(iso: string, days: number): string {
  const d = new Date(iso + 'T00:00:00')
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

// Race day is a Sunday and the last day of week 18. Walk backwards to find the
// Monday that starts week 1 so every week runs Monday..Sunday.
function planStartDate(): string {
  const totalDays = PLAN_WEEKS * 7
  // race date is the final Sunday; week 1 Monday is (totalDays - 1) days earlier
  return addDays(RACE_DATE, -(totalDays - 1))
}

export function generatePlan(): Workout[] {
  const start = planStartDate()
  const workouts: Workout[] = []
  for (let week = 1; week <= PLAN_WEEKS; week++) {
    const template = buildWeek(week)
    for (let day = 0; day < 7; day++) {
      const date = addDays(start, (week - 1) * 7 + day)
      const t = template[day]
      workouts.push({
        id: `w${week}-d${day}`,
        week,
        date,
        dayLabel: DAY_LABELS[day],
        type: t.type,
        title: t.title,
        distanceMi: t.distanceMi,
        description: t.description,
      })
    }
  }
  return workouts
}

export function weeklyMileage(workouts: Workout[], week: number): number {
  return workouts
    .filter((w) => w.week === week)
    .reduce((sum, w) => sum + w.distanceMi, 0)
}

export function currentWeek(workouts: Workout[], today: string): number {
  const weeks = [...new Set(workouts.map((w) => w.week))]
  for (const week of weeks) {
    const days = workouts.filter((w) => w.week === week).map((w) => w.date)
    const last = days[days.length - 1]
    if (today <= last) return week
  }
  return PLAN_WEEKS
}

export function daysUntilRace(today: string): number {
  const a = new Date(today + 'T00:00:00').getTime()
  const b = new Date(RACE_DATE + 'T00:00:00').getTime()
  return Math.round((b - a) / (1000 * 60 * 60 * 24))
}

export function formatDate(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}
