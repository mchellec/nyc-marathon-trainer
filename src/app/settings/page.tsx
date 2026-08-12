"use client";

import { useState } from "react";
import { usePlan } from "@/context/PlanProvider";
import { STORAGE_KEY } from "@/lib/types";

export default function SettingsPage() {
  const { state, hydrated, reset } = usePlan();
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState("");

  if (!hydrated) {
    return <p className="text-sm text-[var(--muted)]">Loading…</p>;
  }

  function handleReset() {
    reset();
    setConfirming(false);
    setMessage("Plan data reset to the seed file. All check-offs and logs cleared.");
  }

  return (
    <main className="animate-fade space-y-8">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
          Preferences
        </p>
        <h1 className="font-display text-3xl tracking-tight text-[var(--ink)]">Settings</h1>
        <p className="text-sm leading-relaxed text-[var(--muted)]">
          Local-first storage — nothing leaves this device. Perfect for demos and Vercel
          deploys with zero backend.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="font-display text-xl text-[var(--ink)]">Athlete & race</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-4 border-b border-[var(--border)] py-2">
            <dt className="text-[var(--muted)]">Athlete</dt>
            <dd className="font-medium">{state.athlete}</dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-[var(--border)] py-2">
            <dt className="text-[var(--muted)]">Race</dt>
            <dd className="text-right font-medium">{state.race.name}</dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-[var(--border)] py-2">
            <dt className="text-[var(--muted)]">Race date</dt>
            <dd className="font-medium">{state.race.date}</dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-[var(--border)] py-2">
            <dt className="text-[var(--muted)]">Plan start</dt>
            <dd className="font-medium">{state.planStart}</dd>
          </div>
          <div className="flex justify-between gap-4 py-2">
            <dt className="text-[var(--muted)]">Workouts</dt>
            <dd className="font-medium">{state.workouts.length}</dd>
          </div>
        </dl>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-xl text-[var(--ink)]">Data</h2>
        <p className="text-sm text-[var(--muted)]">
          Persisted in <code className="rounded bg-[var(--chip)] px-1.5 py-0.5 text-xs">{STORAGE_KEY}</code>{" "}
          via localStorage. Seed source: <code className="rounded bg-[var(--chip)] px-1.5 py-0.5 text-xs">data/plan.json</code>.
        </p>

        {!confirming ? (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-3 text-sm font-semibold text-[var(--ink)] hover:border-[var(--race)] hover:text-[var(--race)]"
          >
            Reset plan data
          </button>
        ) : (
          <div className="space-y-3 rounded-xl bg-[var(--partial-bg)] p-4">
            <p className="text-sm text-[var(--ink)]">
              Clear all statuses and logged runs and reload the seed plan?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 rounded-xl bg-[var(--race)] px-4 py-2.5 text-sm font-semibold text-white"
              >
                Yes, reset
              </button>
            </div>
          </div>
        )}

        {message && (
          <p className="text-sm font-medium text-[var(--accent)]" role="status">
            {message}
          </p>
        )}
      </section>

      <section className="space-y-2 border-t border-[var(--border)] pt-6 text-sm text-[var(--muted)]">
        <h2 className="font-display text-lg text-[var(--ink)]">About this plan</h2>
        <p>
          Built for a mid-August start under 15 mpw with ~11 weeks to the TCS NYC Marathon.
          Volume builds gradually with cutback weeks; the peak long is ~17 mi rather than a
          full 20 — an honest ramp, not a fairy tale.
        </p>
      </section>
    </main>
  );
}
