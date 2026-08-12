import { isSameDay, parseISO, startOfWeek } from "date-fns";
import { toISODate } from "./dates";
import { AppState, LoggedRun, Workout } from "./types";

export function isRunnable(w: Workout): boolean {
  return w.type !== "rest" && w.type !== "cross";
}

export function milesForWorkout(w: Workout): number {
  if (w.status === "skipped") return 0;
  if (w.status === "done" || w.status === "partial") {
    return w.actualMiles ?? w.plannedMiles ?? 0;
  }
  return 0;
}

export function plannedMilesForWorkout(w: Workout): number {
  if (w.type === "rest" || w.type === "cross") return 0;
  if (w.type === "optional") return 0;
  return w.plannedMiles ?? 0;
}

export function weekNumbers(state: AppState): number[] {
  return [...new Set(state.workouts.map((w) => w.weekNumber))].sort((a, b) => a - b);
}

export function getCurrentWeekNumber(state: AppState, today = new Date()): number {
  const weekStartIso = toISODate(startOfWeek(today, { weekStartsOn: 1 }));
  const inCurrentWeek = state.workouts.find((w) => {
    const workoutWeekStart = toISODate(
      startOfWeek(parseISO(w.date), { weekStartsOn: 1 }),
    );
    return workoutWeekStart === weekStartIso;
  });
  if (inCurrentWeek) return inCurrentWeek.weekNumber;

  const raceDate = parseISO(state.race.date);
  const numbers = weekNumbers(state);
  if (today > raceDate) return numbers[numbers.length - 1] ?? 1;
  return numbers[0] ?? 1;
}

export function workoutsForWeek(state: AppState, weekNumber: number): Workout[] {
  return state.workouts.filter((w) => w.weekNumber === weekNumber);
}

export function upcomingWorkouts(state: AppState, limit = 5): Workout[] {
  const today = toISODate(new Date());
  return state.workouts
    .filter((w) => w.date >= today && w.status === "planned")
    .slice(0, limit);
}

export function weekMileage(state: AppState, weekNumber: number) {
  const week = workoutsForWeek(state, weekNumber);
  const planned = week.reduce((sum, w) => sum + plannedMilesForWorkout(w), 0);
  const done = week.reduce((sum, w) => sum + milesForWorkout(w), 0);
  const adHoc = state.loggedRuns
    .filter((r) => {
      if (r.linkedWorkoutId) return false;
      return week.some((w) => w.date === r.date);
    })
    .reduce((sum, r) => sum + r.miles, 0);

  return { planned, done: done + adHoc, workouts: week };
}

export function planProgress(state: AppState) {
  const actionable = state.workouts.filter(isRunnable);
  const completed = actionable.filter(
    (w) => w.status === "done" || w.status === "partial" || w.status === "skipped",
  );
  const doneCount = actionable.filter(
    (w) => w.status === "done" || w.status === "partial",
  ).length;

  return {
    total: actionable.length,
    touched: completed.length,
    done: doneCount,
    percent: actionable.length
      ? Math.round((completed.length / actionable.length) * 100)
      : 0,
  };
}

export function weeklyChartData(state: AppState) {
  return weekNumbers(state).map((weekNumber) => {
    const { planned, done, workouts } = weekMileage(state, weekNumber);
    return {
      week: `W${weekNumber}`,
      weekNumber,
      planned: Number(planned.toFixed(1)),
      done: Number(done.toFixed(1)),
      label: workouts[0]?.date ?? "",
    };
  });
}

export function earliestWorkoutDate(state: AppState): string {
  return state.workouts.reduce(
    (min, w) => (w.date < min ? w.date : min),
    state.planStart,
  );
}

export function totalMilesLogged(state: AppState): number {
  const fromWorkouts = state.workouts.reduce((sum, w) => sum + milesForWorkout(w), 0);
  const adHoc = state.loggedRuns
    .filter((r) => !r.linkedWorkoutId)
    .reduce((sum, r) => sum + r.miles, 0);
  return Number((fromWorkouts + adHoc).toFixed(1));
}

export function runsOnDate(state: AppState, date: string): LoggedRun[] {
  return state.loggedRuns.filter((r) => r.date === date);
}

export function findWorkoutForDate(state: AppState, date: string): Workout | undefined {
  return state.workouts.find((w) => isSameDay(parseISO(w.date), parseISO(date)));
}
