export type WorkoutType = "easy" | "long" | "rest" | "cross" | "race" | "optional";
export type WorkoutStatus = "planned" | "done" | "skipped" | "partial";

export interface Workout {
  id: string;
  date: string;
  weekNumber: number;
  type: WorkoutType;
  plannedMiles: number | null;
  title: string;
  notes: string;
  status: WorkoutStatus;
  actualMiles: number | null;
  completedAt: string | null;
}

export interface LoggedRun {
  id: string;
  date: string;
  miles: number;
  durationMinutes?: number | null;
  notes?: string;
  effort?: number | null;
  createdAt: string;
  linkedWorkoutId?: string | null;
}

export interface RaceInfo {
  name: string;
  date: string;
  distanceMiles: number;
}

export interface PlanSeed {
  athlete: string;
  race: RaceInfo;
  planStart: string;
  philosophy: string[];
  workouts: Workout[];
}

export interface AppState {
  workouts: Workout[];
  loggedRuns: LoggedRun[];
  athlete: string;
  race: RaceInfo;
  planStart: string;
  philosophy: string[];
  version: number;
}

export const STORAGE_KEY = "nyc-marathon-trainer-v1";
export const STORAGE_VERSION = 1;

export const STATUS_CYCLE: WorkoutStatus[] = [
  "planned",
  "done",
  "partial",
  "skipped",
];

export const STATUS_LABELS: Record<WorkoutStatus, string> = {
  planned: "Planned",
  done: "Done",
  partial: "Partial",
  skipped: "Skipped",
};

export const TYPE_LABELS: Record<WorkoutType, string> = {
  easy: "Easy",
  long: "Long",
  rest: "Rest",
  cross: "Cross",
  race: "Race",
  optional: "Optional",
};
