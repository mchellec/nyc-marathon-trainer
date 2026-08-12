"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  addLoggedRun,
  completeWorkoutWithMiles,
  cycleStatus,
  deleteLoggedRun,
  loadState,
  resetState,
  saveState,
  updateWorkoutStatus,
} from "@/lib/storage";
import type { AppState, LoggedRun, WorkoutStatus } from "@/lib/types";

interface PlanContextValue {
  state: AppState;
  hydrated: boolean;
  setStatus: (workoutId: string, status: WorkoutStatus, actualMiles?: number | null) => void;
  cycleWorkoutStatus: (workoutId: string) => void;
  completeWithMiles: (
    workoutId: string,
    miles: number,
    notes?: string,
    extras?: { durationMinutes?: number | null; effort?: number | null },
  ) => void;
  logRun: (run: Omit<LoggedRun, "id" | "createdAt">) => void;
  removeLoggedRun: (runId: string) => void;
  reset: () => void;
}

const PlanContext = createContext<PlanContextValue | null>(null);

export function PlanProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(loadState());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveState(state);
  }, [state, hydrated]);

  const setStatus = useCallback(
    (workoutId: string, status: WorkoutStatus, actualMiles?: number | null) => {
      setState((prev) => updateWorkoutStatus(prev, workoutId, status, actualMiles));
    },
    [],
  );

  const cycleWorkoutStatus = useCallback((workoutId: string) => {
    setState((prev) => {
      const workout = prev.workouts.find((w) => w.id === workoutId);
      if (!workout) return prev;
      const next = cycleStatus(workout.status);
      return updateWorkoutStatus(prev, workoutId, next);
    });
  }, []);

  const completeWithMiles = useCallback(
    (
      workoutId: string,
      miles: number,
      notes?: string,
      extras?: { durationMinutes?: number | null; effort?: number | null },
    ) => {
      setState((prev) =>
        completeWorkoutWithMiles(prev, workoutId, miles, notes, extras),
      );
    },
    [],
  );

  const logRun = useCallback((run: Omit<LoggedRun, "id" | "createdAt">) => {
    setState((prev) => addLoggedRun(prev, run));
  }, []);

  const removeLoggedRun = useCallback((runId: string) => {
    setState((prev) => deleteLoggedRun(prev, runId));
  }, []);

  const reset = useCallback(() => {
    setState(resetState());
  }, []);

  const value = useMemo(
    () => ({
      state,
      hydrated,
      setStatus,
      cycleWorkoutStatus,
      completeWithMiles,
      logRun,
      removeLoggedRun,
      reset,
    }),
    [
      state,
      hydrated,
      setStatus,
      cycleWorkoutStatus,
      completeWithMiles,
      logRun,
      removeLoggedRun,
      reset,
    ],
  );

  return <PlanContext.Provider value={value}>{children}</PlanContext.Provider>;
}

export function usePlan() {
  const ctx = useContext(PlanContext);
  if (!ctx) throw new Error("usePlan must be used within PlanProvider");
  return ctx;
}
