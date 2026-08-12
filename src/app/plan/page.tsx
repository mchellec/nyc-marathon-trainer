"use client";

import { useMemo, useState } from "react";
import { WorkoutRow } from "@/components/WorkoutRow";
import { usePlan } from "@/context/PlanProvider";
import { startOfWeek, parseISO } from "date-fns";
import { formatWeekRange, toISODate } from "@/lib/dates";
import { getCurrentWeekNumber, weekMileage, weekNumbers } from "@/lib/stats";

export default function PlanPage() {
  const { state, hydrated, cycleWorkoutStatus, completeWithMiles } = usePlan();
  const currentWeek = hydrated ? getCurrentWeekNumber(state) : 1;
  const [selectedWeek, setSelectedWeek] = useState<number | null>(null);
  const weekNumber = selectedWeek ?? currentWeek;

  const weeks = useMemo(() => weekNumbers(state), [state]);

  if (!hydrated) {
    return <p className="text-sm text-[var(--muted)]">Loading plan…</p>;
  }

  const { planned, done, workouts } = weekMileage(state, weekNumber);
  const weekStart = workouts[0]
    ? toISODate(startOfWeek(parseISO(workouts[0].date), { weekStartsOn: 1 }))
    : state.planStart;
  const weekLabel = weekNumber === 0 ? "Week 0 · Pre-plan" : `Week ${weekNumber}`;

  return (
    <main className="animate-fade space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
          Training calendar
        </p>
        <h1 className="font-display text-3xl tracking-tight text-[var(--ink)]">Plan</h1>
        <p className="text-sm leading-relaxed text-[var(--muted)]">
          Pre-plan kickoff plus weeks from {formatWeekRange(state.planStart).split(" – ")[0]}{" "}
          through race day. Tap ○ to cycle status: planned → done → partial → skipped.
        </p>
      </header>

      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {weeks.map((w) => {
          const active = w === weekNumber;
          return (
            <button
              key={w}
              type="button"
              onClick={() => setSelectedWeek(w)}
              className={`shrink-0 rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                active
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--surface)] text-[var(--ink)] ring-1 ring-[var(--border-strong)]"
              }`}
              aria-pressed={active}
            >
              W{w}
              {w === 0 ? " · pre" : ""}
              {w === currentWeek ? " · now" : ""}
            </button>
          );
        })}
      </div>

      <section className="space-y-1">
        <div className="flex items-end justify-between gap-3 border-b border-[var(--border)] pb-3">
          <div>
            <h2 className="font-display text-xl text-[var(--ink)]">{weekLabel}</h2>
            <p className="text-sm text-[var(--muted)]">{formatWeekRange(weekStart)}</p>
          </div>
          <p className="text-right text-sm font-medium text-[var(--ink)]">
            {done.toFixed(1)} / {planned.toFixed(1)} mi
            <span className="block text-xs font-normal text-[var(--muted)]">
              done / planned
            </span>
          </p>
        </div>

        {workouts.map((w) => (
          <WorkoutRow
            key={w.id}
            workout={w}
            onCycleStatus={cycleWorkoutStatus}
            onCompleteWithMiles={completeWithMiles}
          />
        ))}
      </section>

      <section className="space-y-2 border-t border-[var(--border)] pt-5">
        <h2 className="font-display text-lg text-[var(--ink)]">Plan notes</h2>
        <ul className="space-y-2 text-sm leading-relaxed text-[var(--muted)]">
          {state.philosophy.map((line) => (
            <li key={line} className="flex gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
