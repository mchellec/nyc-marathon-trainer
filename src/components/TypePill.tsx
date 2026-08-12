import { TYPE_LABELS, type WorkoutType } from "@/lib/types";

const styles: Record<WorkoutType, string> = {
  easy: "text-[var(--easy)]",
  long: "text-[var(--long)]",
  rest: "text-[var(--muted)]",
  cross: "text-[var(--cross)]",
  race: "text-[var(--race)]",
  optional: "text-[var(--optional)]",
};

export function TypePill({ type }: { type: WorkoutType }) {
  return (
    <span className={`text-xs font-semibold uppercase tracking-[0.08em] ${styles[type]}`}>
      {TYPE_LABELS[type]}
    </span>
  );
}
