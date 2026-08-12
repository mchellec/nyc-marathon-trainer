"use client";

import { FormEvent, useMemo, useState } from "react";
import planSeed from "../../../data/plan.json";
import { usePlan } from "@/context/PlanProvider";
import { formatShortDate, todayISO } from "@/lib/dates";

function earliestSeedDate() {
  return planSeed.workouts.reduce(
    (min, w) => (w.date < min ? w.date : min),
    planSeed.planStart,
  );
}

function defaultLogDate() {
  const today = todayISO();
  const earliest = earliestSeedDate();
  if (today < earliest) return earliest;
  if (today > planSeed.race.date) return planSeed.race.date;
  return today;
}

export default function LogPage() {
  const { state, hydrated, logRun, removeLoggedRun, completeWithMiles } = usePlan();
  const [date, setDate] = useState(defaultLogDate);
  const [miles, setMiles] = useState("");
  const [duration, setDuration] = useState("");
  const [effort, setEffort] = useState("");
  const [notes, setNotes] = useState("");
  const [linkWorkout, setLinkWorkout] = useState(true);
  const [savedMsg, setSavedMsg] = useState("");

  const matchingWorkout = useMemo(
    () =>
      state.workouts.find(
        (w) =>
          w.date === date &&
          w.type !== "rest" &&
          w.type !== "cross" &&
          w.status === "planned",
      ),
    [state.workouts, date],
  );

  if (!hydrated) {
    return <p className="text-sm text-[var(--muted)]">Loading…</p>;
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const milesNum = Number(miles);
    if (!Number.isFinite(milesNum) || milesNum <= 0) return;

    const durationMinutes = duration ? Number(duration) : null;
    const effortNum = effort ? Number(effort) : null;

    if (linkWorkout && matchingWorkout) {
      completeWithMiles(matchingWorkout.id, milesNum, notes.trim() || undefined, {
        durationMinutes:
          durationMinutes && Number.isFinite(durationMinutes) ? durationMinutes : null,
        effort: effortNum && Number.isFinite(effortNum) ? effortNum : null,
      });
      setSavedMsg(`Logged ${milesNum} mi and marked “${matchingWorkout.title}” complete.`);
    } else {
      logRun({
        date,
        miles: milesNum,
        durationMinutes:
          durationMinutes && Number.isFinite(durationMinutes) ? durationMinutes : null,
        effort: effortNum && Number.isFinite(effortNum) ? effortNum : null,
        notes: notes.trim() || undefined,
        linkedWorkoutId: null,
      });
      setSavedMsg(`Logged ${milesNum} mi on ${formatShortDate(date)}.`);
    }

    setMiles("");
    setDuration("");
    setEffort("");
    setNotes("");
  }

  return (
    <main className="animate-fade space-y-8">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
          Activity
        </p>
        <h1 className="font-display text-3xl tracking-tight text-[var(--ink)]">Log a run</h1>
        <p className="text-sm leading-relaxed text-[var(--muted)]">
          Add ad-hoc miles or complete a planned workout with what you actually ran.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Date</span>
          <input
            type="date"
            required
            value={date}
            min={state.workouts.reduce(
              (min, w) => (w.date < min ? w.date : min),
              state.planStart,
            )}
            max={state.race.date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2.5 outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium">Miles</span>
          <input
            type="number"
            inputMode="decimal"
            min={0.1}
            step={0.1}
            required
            value={miles}
            onChange={(e) => setMiles(e.target.value)}
            placeholder="e.g. 4.2"
            className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2.5 outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Duration (min)</span>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="Optional"
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2.5 outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Effort (1–10)</span>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={10}
              step={1}
              value={effort}
              onChange={(e) => setEffort(e.target.value)}
              placeholder="Optional"
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2.5 outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-1 block text-sm font-medium">Notes</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Weather, how legs felt, fueling…"
            className="w-full resize-none rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3 py-2.5 outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
          />
        </label>

        {matchingWorkout && (
          <label className="flex items-start gap-3 rounded-xl bg-[var(--today-bg)] p-3 text-sm">
            <input
              type="checkbox"
              checked={linkWorkout}
              onChange={(e) => setLinkWorkout(e.target.checked)}
              className="mt-1"
            />
            <span>
              Also complete planned workout:{" "}
              <strong className="font-semibold">{matchingWorkout.title}</strong>
              {matchingWorkout.plannedMiles != null
                ? ` (${matchingWorkout.plannedMiles} mi planned)`
                : ""}
            </span>
          </label>
        )}

        <button
          type="submit"
          className="w-full rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          Save run
        </button>

        {savedMsg && (
          <p className="text-sm font-medium text-[var(--accent)]" role="status">
            {savedMsg}
          </p>
        )}
      </form>

      <section className="space-y-3 border-t border-[var(--border)] pt-6">
        <h2 className="font-display text-xl text-[var(--ink)]">Recent logs</h2>
        {state.loggedRuns.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">No logged runs yet.</p>
        ) : (
          <ul className="space-y-3">
            {state.loggedRuns.slice(0, 20).map((run) => (
              <li
                key={run.id}
                className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-3"
              >
                <div>
                  <div className="font-medium text-[var(--ink)]">
                    {run.miles} mi · {formatShortDate(run.date)}
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--muted)]">
                    {run.durationMinutes ? `${run.durationMinutes} min` : null}
                    {run.durationMinutes && run.effort ? " · " : null}
                    {run.effort ? `Effort ${run.effort}/10` : null}
                    {!run.durationMinutes && !run.effort ? "Ad-hoc log" : null}
                    {run.linkedWorkoutId ? " · Linked to plan" : null}
                  </div>
                  {run.notes && (
                    <p className="mt-1 text-sm text-[var(--muted)]">{run.notes}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeLoggedRun(run.id)}
                  className="text-xs font-semibold text-[var(--muted)] hover:text-[var(--race)]"
                  aria-label={`Delete log from ${run.date}`}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
