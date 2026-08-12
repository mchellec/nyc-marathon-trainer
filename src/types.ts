export type WorkoutType =
  | 'rest'
  | 'easy'
  | 'long'
  | 'tempo'
  | 'speed'
  | 'cross'
  | 'race'

export interface Workout {
  id: string
  week: number
  date: string // ISO yyyy-mm-dd
  dayLabel: string // e.g. "Mon"
  type: WorkoutType
  title: string
  distanceMi: number // planned distance, 0 for rest/cross
  description: string
}

export interface RunLogEntry {
  id: string
  date: string // ISO yyyy-mm-dd
  distanceMi: number
  durationMin: number
  notes: string
}
