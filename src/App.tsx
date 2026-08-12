import { useEffect, useMemo, useState } from 'react'
import type { RunLogEntry, Workout, WorkoutType } from './types'
import {
  RACE_DATE,
  RACE_NAME,
  currentWeek,
  daysUntilRace,
  formatDate,
  generatePlan,
  weeklyMileage,
} from './plan'
import {
  loadCompleted,
  loadRunLog,
  saveCompleted,
  saveRunLog,
} from './storage'

const TODAY = new Date().toISOString().slice(0, 10)

const TYPE_EMOJI: Record<WorkoutType, string> = {
  rest: '😴',
  easy: '🏃',
  long: '🥾',
  tempo: '⚡',
  speed: '💨',
  cross: '🚴',
  race: '🏅',
}

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="stat-card">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  )
}

function WorkoutRow({
  workout,
  done,
  onToggle,
}: {
  workout: Workout
  done: boolean
  onToggle: () => void
}) {
  const isToday = workout.date === TODAY
  return (
    <li className={`workout ${done ? 'is-done' : ''} ${isToday ? 'is-today' : ''}`}>
      <label className="workout-check">
        <input
          type="checkbox"
          checked={done}
          onChange={onToggle}
          disabled={workout.type === 'rest' || workout.type === 'cross'}
          aria-label={`Mark ${workout.title} on ${workout.dayLabel} complete`}
        />
        <span className="checkmark" aria-hidden="true" />
      </label>
      <span className="workout-day">
        {workout.dayLabel}
        <span className="workout-date">{formatDate(workout.date)}</span>
      </span>
      <span className="workout-emoji" aria-hidden="true">
        {TYPE_EMOJI[workout.type]}
      </span>
      <span className="workout-body">
        <span className="workout-title">
          {workout.title}
          {isToday && <span className="today-pill">Today</span>}
        </span>
        <span className="workout-desc">{workout.description}</span>
      </span>
      <span className="workout-miles">
        {workout.distanceMi > 0 ? `${workout.distanceMi} mi` : '—'}
      </span>
    </li>
  )
}

function TrainingPlan({
  plan,
  completed,
  onToggle,
  activeWeek,
}: {
  plan: Workout[]
  completed: Set<string>
  onToggle: (id: string) => void
  activeWeek: number
}) {
  const [openWeek, setOpenWeek] = useState(activeWeek)
  const weeks = useMemo(() => [...new Set(plan.map((w) => w.week))], [plan])

  return (
    <div className="weeks">
      {weeks.map((week) => {
        const workouts = plan.filter((w) => w.week === week)
        const runnable = workouts.filter((w) => w.distanceMi > 0)
        const doneCount = runnable.filter((w) => completed.has(w.id)).length
        const isOpen = openWeek === week
        const isCurrent = week === activeWeek
        return (
          <div key={week} className={`week ${isCurrent ? 'week-current' : ''}`}>
            <button
              className="week-header"
              onClick={() => setOpenWeek(isOpen ? -1 : week)}
              aria-expanded={isOpen}
            >
              <span className="week-name">
                Week {week}
                {isCurrent && <span className="current-pill">This week</span>}
                {week === weeks.length && <span className="race-pill">Race week</span>}
              </span>
              <span className="week-meta">
                <span className="week-progress">
                  {doneCount}/{runnable.length} done
                </span>
                <span className="week-total">{weeklyMileage(plan, week)} mi</span>
                <span className={`chevron ${isOpen ? 'open' : ''}`}>▸</span>
              </span>
            </button>
            {isOpen && (
              <ul className="workout-list">
                {workouts.map((w) => (
                  <WorkoutRow
                    key={w.id}
                    workout={w}
                    done={completed.has(w.id)}
                    onToggle={() => onToggle(w.id)}
                  />
                ))}
              </ul>
            )}
          </div>
        )
      })}
    </div>
  )
}

function RunLog({
  log,
  onAdd,
  onDelete,
}: {
  log: RunLogEntry[]
  onAdd: (entry: Omit<RunLogEntry, 'id'>) => void
  onDelete: (id: string) => void
}) {
  const [date, setDate] = useState(TODAY)
  const [distance, setDistance] = useState('')
  const [duration, setDuration] = useState('')
  const [notes, setNotes] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const distanceMi = parseFloat(distance)
    if (!distanceMi || distanceMi <= 0) return
    onAdd({
      date,
      distanceMi,
      durationMin: parseFloat(duration) || 0,
      notes: notes.trim(),
    })
    setDistance('')
    setDuration('')
    setNotes('')
  }

  const sorted = [...log].sort((a, b) => (a.date < b.date ? 1 : -1))

  const pace = (e: RunLogEntry) =>
    e.durationMin > 0 && e.distanceMi > 0
      ? `${(e.durationMin / e.distanceMi).toFixed(1)} min/mi`
      : '—'

  return (
    <div className="runlog">
      <form className="log-form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="log-date">Date</label>
          <input id="log-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="log-distance">Distance (mi)</label>
          <input
            id="log-distance"
            type="number"
            step="0.1"
            min="0"
            placeholder="e.g. 5.0"
            value={distance}
            onChange={(e) => setDistance(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="log-duration">Time (min)</label>
          <input
            id="log-duration"
            type="number"
            step="1"
            min="0"
            placeholder="e.g. 45"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          />
        </div>
        <div className="field field-grow">
          <label htmlFor="log-notes">Notes</label>
          <input
            id="log-notes"
            type="text"
            placeholder="Felt strong on the bridges"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
        <button type="submit" className="btn-primary">
          Log run
        </button>
      </form>

      {sorted.length === 0 ? (
        <p className="empty">No runs logged yet. Add your first run above! 🏃</p>
      ) : (
        <table className="log-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Distance</th>
              <th>Time</th>
              <th>Pace</th>
              <th>Notes</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {sorted.map((e) => (
              <tr key={e.id}>
                <td>{formatDate(e.date)}</td>
                <td>{e.distanceMi} mi</td>
                <td>{e.durationMin > 0 ? `${e.durationMin} min` : '—'}</td>
                <td>{pace(e)}</td>
                <td className="log-notes">{e.notes || '—'}</td>
                <td>
                  <button className="btn-delete" onClick={() => onDelete(e.id)} aria-label="Delete run">
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default function App() {
  const plan = useMemo(() => generatePlan(), [])
  const activeWeek = useMemo(() => currentWeek(plan, TODAY), [plan])

  const [completed, setCompleted] = useState<Set<string>>(() => loadCompleted())
  const [runLog, setRunLog] = useState<RunLogEntry[]>(() => loadRunLog())
  const [tab, setTab] = useState<'plan' | 'log'>('plan')

  useEffect(() => saveCompleted(completed), [completed])
  useEffect(() => saveRunLog(runLog), [runLog])

  const toggle = (id: string) =>
    setCompleted((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const addRun = (entry: Omit<RunLogEntry, 'id'>) =>
    setRunLog((prev) => [...prev, { ...entry, id: `run-${Date.now()}` }])

  const deleteRun = (id: string) => setRunLog((prev) => prev.filter((e) => e.id !== id))

  const runnable = plan.filter((w) => w.distanceMi > 0)
  const doneWorkouts = runnable.filter((w) => completed.has(w.id))
  const plannedMilesDone = doneWorkouts.reduce((s, w) => s + w.distanceMi, 0)
  const totalPlannedMiles = runnable.reduce((s, w) => s + w.distanceMi, 0)
  const loggedMiles = runLog.reduce((s, e) => s + e.distanceMi, 0)
  const days = daysUntilRace(TODAY)

  return (
    <div className="app">
      <header className="hero">
        <div className="hero-top">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">🗽</span>
            <div>
              <h1>NYC Marathon Trainer</h1>
              <p className="tagline">
                {RACE_NAME} · {new Date(RACE_DATE + 'T00:00:00').toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>
          <div className="countdown">
            <span className="countdown-num">{days > 0 ? days : 0}</span>
            <span className="countdown-label">{days > 0 ? 'days to go' : 'Race day!'}</span>
          </div>
        </div>

        <div className="stats">
          <StatCard label="Workouts done" value={`${doneWorkouts.length}/${runnable.length}`} />
          <StatCard
            label="Planned miles done"
            value={`${Math.round(plannedMilesDone)}`}
            sub={`of ${Math.round(totalPlannedMiles)} mi`}
          />
          <StatCard label="Miles logged" value={loggedMiles.toFixed(1)} sub="from run log" />
          <StatCard label="Current week" value={`${activeWeek}`} sub="of 18" />
        </div>
      </header>

      <nav className="tabs">
        <button className={tab === 'plan' ? 'active' : ''} onClick={() => setTab('plan')}>
          Training Plan
        </button>
        <button className={tab === 'log' ? 'active' : ''} onClick={() => setTab('log')}>
          Run Log
        </button>
      </nav>

      <main className="content">
        {tab === 'plan' ? (
          <TrainingPlan plan={plan} completed={completed} onToggle={toggle} activeWeek={activeWeek} />
        ) : (
          <RunLog log={runLog} onAdd={addRun} onDelete={deleteRun} />
        )}
      </main>

      <footer className="foot">
        <span>Built for the 2026 TCS NYC Marathon · progress saves to this browser</span>
      </footer>
    </div>
  )
}
