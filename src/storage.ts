import type { RunLogEntry } from './types'

const DONE_KEY = 'nyc-marathon.completedWorkouts'
const LOG_KEY = 'nyc-marathon.runLog'

export function loadCompleted(): Set<string> {
  try {
    const raw = localStorage.getItem(DONE_KEY)
    if (!raw) return new Set()
    return new Set(JSON.parse(raw) as string[])
  } catch {
    return new Set()
  }
}

export function saveCompleted(done: Set<string>): void {
  localStorage.setItem(DONE_KEY, JSON.stringify([...done]))
}

export function loadRunLog(): RunLogEntry[] {
  try {
    const raw = localStorage.getItem(LOG_KEY)
    if (!raw) return []
    return JSON.parse(raw) as RunLogEntry[]
  } catch {
    return []
  }
}

export function saveRunLog(log: RunLogEntry[]): void {
  localStorage.setItem(LOG_KEY, JSON.stringify(log))
}
