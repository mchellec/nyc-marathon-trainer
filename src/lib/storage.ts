import planSeed from "../../data/plan.json";
import {
  AppState,
  LoggedRun,
  PlanSeed,
  STORAGE_KEY,
  STORAGE_VERSION,
  Workout,
  WorkoutStatus,
} from "./types";

const seed = planSeed as PlanSeed;

export function createInitialState(): AppState {
  return {
    athlete: seed.athlete,
    race: seed.race,
    planStart: seed.planStart,
    philosophy: seed.philosophy,
    workouts: seed.workouts.map((w) => ({ ...w })),
    loggedRuns: [],
    version: STORAGE_VERSION,
  };
}

export function loadState(): AppState {
  if (typeof window === "undefined") {
    return createInitialState();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();

    const parsed = JSON.parse(raw) as AppState;
    if (!parsed?.workouts?.length || parsed.version !== STORAGE_VERSION) {
      return createInitialState();
    }

    return {
      ...createInitialState(),
      ...parsed,
      workouts: mergeWorkouts(createInitialState().workouts, parsed.workouts),
      loggedRuns: parsed.loggedRuns ?? [],
    };
  } catch {
    return createInitialState();
  }
}

function mergeWorkouts(seedWorkouts: Workout[], saved: Workout[]): Workout[] {
  const savedById = new Map(saved.map((w) => [w.id, w]));
  return seedWorkouts.map((w) => {
    const prev = savedById.get(w.id);
    if (!prev) return w;
    return {
      ...w,
      status: prev.status,
      actualMiles: prev.actualMiles,
      completedAt: prev.completedAt,
    };
  });
}

export function saveState(state: AppState): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState(): AppState {
  const next = createInitialState();
  saveState(next);
  return next;
}

export function cycleStatus(current: WorkoutStatus): WorkoutStatus {
  const order: WorkoutStatus[] = ["planned", "done", "partial", "skipped"];
  const idx = order.indexOf(current);
  return order[(idx + 1) % order.length];
}

export function updateWorkoutStatus(
  state: AppState,
  workoutId: string,
  status: WorkoutStatus,
  actualMiles?: number | null,
): AppState {
  const workouts = state.workouts.map((w) => {
    if (w.id !== workoutId) return w;
    const next: Workout = {
      ...w,
      status,
      actualMiles:
        actualMiles !== undefined
          ? actualMiles
          : status === "planned" || status === "skipped"
            ? null
            : (w.actualMiles ?? w.plannedMiles),
      completedAt:
        status === "done" || status === "partial"
          ? (w.completedAt ?? new Date().toISOString())
          : null,
    };
    return next;
  });
  return { ...state, workouts };
}

export function addLoggedRun(
  state: AppState,
  run: Omit<LoggedRun, "id" | "createdAt">,
): AppState {
  const logged: LoggedRun = {
    ...run,
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  return { ...state, loggedRuns: [logged, ...state.loggedRuns] };
}

export function deleteLoggedRun(state: AppState, runId: string): AppState {
  return {
    ...state,
    loggedRuns: state.loggedRuns.filter((r) => r.id !== runId),
  };
}

export function completeWorkoutWithMiles(
  state: AppState,
  workoutId: string,
  actualMiles: number,
  notes?: string,
  extras?: { durationMinutes?: number | null; effort?: number | null },
): AppState {
  const workout = state.workouts.find((w) => w.id === workoutId);
  if (!workout) return state;

  const planned = workout.plannedMiles ?? 0;
  const status: WorkoutStatus =
    planned > 0 && actualMiles < planned * 0.85 ? "partial" : "done";

  let next = updateWorkoutStatus(state, workoutId, status, actualMiles);

  next = addLoggedRun(next, {
    date: workout.date,
    miles: actualMiles,
    notes: notes || workout.title,
    linkedWorkoutId: workoutId,
    durationMinutes: extras?.durationMinutes ?? null,
    effort: extras?.effort ?? null,
  });

  return next;
}
