import {
  addDays,
  format,
  isAfter,
  isBefore,
  isSameDay,
  parseISO,
  startOfDay,
  startOfWeek,
} from "date-fns";

export function parseDate(iso: string): Date {
  return parseISO(iso);
}

export function toISODate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function formatShortDate(iso: string): string {
  return format(parseISO(iso), "EEE, MMM d");
}

export function formatDayName(iso: string): string {
  return format(parseISO(iso), "EEE");
}

export function formatMonthDay(iso: string): string {
  return format(parseISO(iso), "MMM d");
}

export function formatWeekRange(startIso: string): string {
  const start = parseISO(startIso);
  const end = addDays(start, 6);
  return `${format(start, "MMM d")} – ${format(end, "MMM d")}`;
}

export function todayISO(): string {
  return toISODate(startOfDay(new Date()));
}

export function isToday(iso: string): boolean {
  return isSameDay(parseISO(iso), new Date());
}

export function isPast(iso: string): boolean {
  return isBefore(startOfDay(parseISO(iso)), startOfDay(new Date()));
}

export function isFuture(iso: string): boolean {
  return isAfter(startOfDay(parseISO(iso)), startOfDay(new Date()));
}

export function weekStartMonday(date: Date = new Date()): Date {
  return startOfWeek(date, { weekStartsOn: 1 });
}

export function daysUntil(iso: string): number {
  const target = startOfDay(parseISO(iso));
  const now = startOfDay(new Date());
  return Math.round((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}
