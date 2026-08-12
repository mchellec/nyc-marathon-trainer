"use client";

import Link from "next/link";
import { StatTile } from "@/components/StatTile";
import { WeeklyChart } from "@/components/WeeklyChart";
import { WorkoutRow } from "@/components/WorkoutRow";
import { usePlan } from "@/context/PlanProvider";
import { daysUntil, formatShortDate } from "@/lib/dates";
import {
  getCurrentWeekNumber,
  planProgress,
  totalMilesLogged,
  upcomingWorkouts,
  weekMileage,
  weeklyChartData,
} from "@/lib/stats";

export default function DashboardPage() {
  const { state, hydrated, cycleWorkoutStatus, completeWithMiles } = usePlan();

  if (!hydrated) {
    return <p className="text-sm text-[var(--muted)]">Loading plan…</p>;
  }

  const weekNumber = getCurrentWeekNumber(state);
  const week = weekMileage(state, weekNumber);
  const progress = planProgress(state);
  const upcoming = upcomingWorkouts(state, 4);
  const chart = weeklyChartData(state);
  const raceDays = daysUntil(state.race.date);
  const milesLogged = totalMilesLogged(state);

  return (
    <main className="animate-fade space-y-8">
      <header className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
          Training · NYC Marathon
        </p>
        <h1 className="font-display text-[2.35rem] leading-[1.05] tracking-tight text-[var(--ink)]">
          {state.athlete}
        </h1>
        <p className="max-w-md text-[15px] leading-relaxed text-[var(--muted)]">
          Careful ramp from under 15 mpw. Peak long ~16–18 mi, peak week ~35–40 mpw —
          honest prep for {formatShortDate(state.race.date)}.
        </p>
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
          <span className="font-semibold text-[var(--ink)]">
            {raceDays > 0
              ? `${raceDays} days to race`
              : raceDays === 0
                ? "Race day"
                : "Race complete"}
          </span>
          <span className="text-[var(--muted)]">{state.race.name}</span>
        </div>
      </header>

      <section className="stagger grid grid-cols-2 gap-x-6 gap-y-5 border-y border-[var(--border)] py-5">
        <StatTile
          label="This week"
          value={`${week.done.toFixed(1)} / ${week.planned.toFixed(0)}`}
          hint="mi done vs planned"
        />
        <StatTile
          label="Plan progress"
          value={`${progress.percent}%`}
          hint={`${progress.touched} of ${progress.total} workouts`}
        />
        <StatTile label="Miles logged" value={`${milesLogged}`} hint="all sources" />
        <StatTile
          label="Current week"
          value={`W${weekNumber}`}
          hint={weekNumber === 0 ? "pre-plan kickoff" : "of 11 plan weeks"}
        />
      </section>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-xl text-[var(--ink)]">Weekly mileage</h2>
          <Link
            href="/plan"
            className="text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            Full plan
          </Link>
        </div>
        <WeeklyChart data={chart} />
      </section>

      <section className="space-y-1">
        <div className="mb-2 flex items-end justify-between gap-3">
          <h2 className="font-display text-xl text-[var(--ink)]">Up next</h2>
          <Link
            href="/log"
            className="text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            Log a run
          </Link>
        </div>
        {upcoming.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">
            No upcoming planned workouts. Check the plan or log an ad-hoc run.
          </p>
        ) : (
          upcoming.map((w) => (
            <WorkoutRow
              key={w.id}
              workout={w}
              compact
              onCycleStatus={cycleWorkoutStatus}
              onCompleteWithMiles={completeWithMiles}
            />
          ))
        )}
      </section>
    </main>
  );
}
