"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  completeWithMiles,
  cycleWorkoutStatus,
  getHydratedSnapshot,
  getServerHydratedSnapshot,
  getServerSnapshot,
  getSnapshot,
  hydratePlanStore,
  logRun,
  removeLoggedRun,
  resetPlan,
  setWorkoutStatus,
  subscribe,
} from "@/lib/plan-store";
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
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const hydrated = useSyncExternalStore(
    subscribe,
    getHydratedSnapshot,
    getServerHydratedSnapshot,
  );

  useEffect(() => {
    hydratePlanStore();
  }, []);

  const value = useMemo<PlanContextValue>(
    () => ({
      state,
      hydrated,
      setStatus: setWorkoutStatus,
      cycleWorkoutStatus,
      completeWithMiles,
      logRun,
      removeLoggedRun,
      reset: resetPlan,
    }),
    [state, hydrated],
  );

  return <PlanContext.Provider value={value}>{children}</PlanContext.Provider>;
}

export function usePlan() {
  const ctx = useContext(PlanContext);
  if (!ctx) throw new Error("usePlan must be used within PlanProvider");
  return ctx;
}
