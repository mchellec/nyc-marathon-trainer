import { STATUS_LABELS, type WorkoutStatus } from "@/lib/types";

const styles: Record<WorkoutStatus, string> = {
  planned: "bg-[var(--chip)] text-[var(--muted)]",
  done: "bg-[var(--done-bg)] text-[var(--done)]",
  partial: "bg-[var(--partial-bg)] text-[var(--partial)]",
  skipped: "bg-[var(--skip-bg)] text-[var(--skip)]",
};

export function StatusBadge({ status }: { status: WorkoutStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${styles[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
