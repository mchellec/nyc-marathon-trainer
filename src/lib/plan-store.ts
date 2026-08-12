import {
  addLoggedRun,
  completeWorkoutWithMiles,
  createInitialState,
  cycleStatus,
  deleteLoggedRun,
  loadState,
  resetState,
  saveState,
  updateWorkoutStatus,
} from "./storage";
import type { AppState, LoggedRun, WorkoutStatus } from "./types";

type Listener = () => void;

let state: AppState = createInitialState();
let hydrated = false;
const listeners = new Set<Listener>();

function emit() {
  for (const listener of listeners) listener();
}

function setState(next: AppState | ((prev: AppState) => AppState)) {
  state = typeof next === "function" ? next(state) : next;
  if (hydrated) saveState(state);
  emit();
}

export function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSnapshot(): AppState {
  return state;
}

export function getServerSnapshot(): AppState {
  return createInitialState();
}

export function getHydratedSnapshot(): boolean {
  return hydrated;
}

export function getServerHydratedSnapshot(): boolean {
  return false;
}

export function hydratePlanStore() {
  if (hydrated || typeof window === "undefined") return;
  state = loadState();
  hydrated = true;
  emit();
}

export function setWorkoutStatus(
  workoutId: string,
  status: WorkoutStatus,
  actualMiles?: number | null,
) {
  setState((prev) => updateWorkoutStatus(prev, workoutId, status, actualMiles));
}

export function cycleWorkoutStatus(workoutId: string) {
  setState((prev) => {
    const workout = prev.workouts.find((w) => w.id === workoutId);
    if (!workout) return prev;
    return updateWorkoutStatus(prev, workoutId, cycleStatus(workout.status));
  });
}

export function completeWithMiles(
  workoutId: string,
  miles: number,
  notes?: string,
  extras?: { durationMinutes?: number | null; effort?: number | null },
) {
  setState((prev) => completeWorkoutWithMiles(prev, workoutId, miles, notes, extras));
}

export function logRun(run: Omit<LoggedRun, "id" | "createdAt">) {
  setState((prev) => addLoggedRun(prev, run));
}

export function removeLoggedRun(runId: string) {
  setState((prev) => deleteLoggedRun(prev, runId));
}

export function resetPlan() {
  setState(resetState());
}
