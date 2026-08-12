"use client";

import { FormEvent, useEffect, useId, useRef, useState } from "react";
import type { Workout } from "@/lib/types";

interface Props {
  workout: Workout;
  onClose: () => void;
  onSubmit: (miles: number, notes?: string) => void;
}

export function CompleteWorkoutDialog({ workout, onClose, onSubmit }: Props) {
  const titleId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [miles, setMiles] = useState(
    String(workout.actualMiles ?? workout.plannedMiles ?? ""),
  );
  const [notes, setNotes] = useState("");

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const value = Number(miles);
    if (!Number.isFinite(value) || value < 0) return;
    onSubmit(value, notes.trim() || undefined);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 p-4 sm:items-center"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-md animate-rise rounded-2xl bg-[var(--surface)] p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id={titleId} className="font-display text-xl text-[var(--ink)]">
          Complete workout
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {workout.title}
          {workout.plannedMiles != null ? ` · planned ${workout.plannedMiles} mi` : ""}
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-[var(--ink)]">
              Actual miles
            </span>
            <input
              ref={inputRef}
              type="number"
              inputMode="decimal"
              min={0}
              step={0.1}
              required
              value={miles}
              onChange={(e) => setMiles(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2.5 text-[var(--ink)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-[var(--ink)]">
              Notes (optional)
            </span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full resize-none rounded-xl border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2.5 text-[var(--ink)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
              placeholder="How did it feel?"
            />
          </label>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-[var(--border-strong)] px-4 py-2.5 text-sm font-semibold text-[var(--ink)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
