"use client";

import { useState } from "react";
import { formatDayName, formatMonthDay, isToday } from "@/lib/dates";
import type { Workout } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";
import { TypePill } from "./TypePill";
import { CompleteWorkoutDialog } from "./CompleteWorkoutDialog";

interface WorkoutRowProps {
  workout: Workout;
  onCycleStatus: (id: string) => void;
  onCompleteWithMiles: (id: string, miles: number, notes?: string) => void;
  compact?: boolean;
}

export function WorkoutRow({
  workout,
  onCycleStatus,
  onCompleteWithMiles,
  compact = false,
}: WorkoutRowProps) {
  const [open, setOpen] = useState(false);
  const today = isToday(workout.date);
  const isRestLike = workout.type === "rest" || workout.type === "cross";

  return (
    <>
      <article
        className={`group relative flex gap-3 border-b border-[var(--border)] py-3.5 last:border-b-0 ${
          today ? "bg-[var(--today-bg)] -mx-3 px-3 rounded-xl border-b-transparent" : ""
        }`}
      >
        <div className="w-12 shrink-0 pt-0.5 text-center">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">
            {formatDayName(workout.date)}
          </div>
          <div className="font-display text-lg leading-none text-[var(--ink)]">
            {formatMonthDay(workout.date).split(" ")[1]}
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <TypePill type={workout.type} />
            {today && (
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--accent)]">
                Today
              </span>
            )}
          </div>
          <h3 className="mt-0.5 truncate font-medium text-[var(--ink)]">{workout.title}</h3>
          {!compact && workout.notes && (
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[var(--muted)]">
              {workout.notes}
            </p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge status={workout.status} />
            {workout.plannedMiles != null && (
              <span className="text-xs text-[var(--muted)]">
                Planned {workout.plannedMiles}
                {workout.actualMiles != null ? ` · Actual ${workout.actualMiles}` : ""} mi
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <button
            type="button"
            onClick={() => onCycleStatus(workout.id)}
            className="min-h-11 min-w-11 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-semibold text-[var(--ink)] shadow-sm transition hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            aria-label={`Mark ${workout.title} as next status (currently ${workout.status})`}
            title="Tap to cycle: planned → done → partial → skipped"
          >
            {statusGlyph(workout.status)}
          </button>
          {!isRestLike && workout.plannedMiles != null && (
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="text-[11px] font-medium text-[var(--accent)] underline-offset-2 hover:underline"
            >
              Log miles
            </button>
          )}
        </div>
      </article>

      {open && (
        <CompleteWorkoutDialog
          workout={workout}
          onClose={() => setOpen(false)}
          onSubmit={(miles, notes) => {
            onCompleteWithMiles(workout.id, miles, notes);
            setOpen(false);
          }}
        />
      )}
    </>
  );
}

function statusGlyph(status: Workout["status"]) {
  switch (status) {
    case "done":
      return "✓";
    case "partial":
      return "½";
    case "skipped":
      return "–";
    default:
      return "○";
  }
}
