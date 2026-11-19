import { tz } from "@date-fns/tz";
import {
  addDays,
  addHours,
  addMonths,
  differenceInCalendarDays,
  endOfDay,
  endOfMonth,
  format,
  getDaysInMonth,
  startOfDay,
  startOfMonth,
  subMonths,
} from "date-fns";
import type { IsoDate, IsoInstant } from "./types";

/**
 * All storage is UTC; every calendar notion (today, this month, end of day)
 * is Europe/London, so BST/GMT changeovers are handled by the tz context.
 */
export const LONDON = "Europe/London";
const inLondon = { in: tz(LONDON) };

type DateInput = Date | IsoInstant | number;

const toDate = (d: DateInput) => (d instanceof Date ? d : new Date(d));
const iso = (d: Date) => new Date(d.getTime()).toISOString();

export interface Range {
  /** Inclusive UTC start. */
  start: IsoInstant;
  /** Exclusive UTC end. */
  end: IsoInstant;
}

export function londonDayRange(d: DateInput): Range {
  const start = startOfDay(toDate(d), inLondon);
  return { start: iso(start), end: iso(addDays(start, 1, inLondon)) };
}

export function londonMonthRange(d: DateInput): Range {
  const start = startOfMonth(toDate(d), inLondon);
  return { start: iso(start), end: iso(addMonths(start, 1, inLondon)) };
}

/** The London month `offset` months before the month containing `d`. */
export function londonMonthRangeOffset(d: DateInput, offset: number): Range {
  return londonMonthRange(subMonths(startOfMonth(toDate(d), inLondon), offset, inLondon));
}

export function inRange(instant: IsoInstant | null | undefined, range: Range): boolean {
  if (!instant) return false;
  const t = Date.parse(instant);
  return t >= Date.parse(range.start) && t < Date.parse(range.end);
}

/** "YYYY-MM-DD" for the London calendar date of an instant. */
export function londonDate(d: DateInput): IsoDate {
  return format(toDate(d), "yyyy-MM-dd", inLondon);
}

/** Calendar-day arithmetic for date-only operational deadlines, including DST. */
export function addDaysToLondonDate(date: IsoDate, days: number): IsoDate {
  return londonDate(addDays(new Date(date + "T12:00:00Z"), days, inLondon));
}

/** "YYYY-MM" London month key. */
export function londonMonthKey(d: DateInput): string {
  return format(toDate(d), "yyyy-MM", inLondon);
}

/** 23:59:59.999 London time on the instant's London date, as UTC. */
export function endOfLondonDay(d: DateInput): IsoInstant {
  return iso(endOfDay(toDate(d), inLondon));
}

/** 09:00 London on a London calendar date — used for date-only due dates. */
export function londonMorning(date: IsoDate): IsoInstant {
  const [y, m, day] = date.split("-").map(Number);
  const start = startOfDay(new Date(Date.UTC(y, m - 1, day, 12)), inLondon);
  return iso(addHours(start, 9, inLondon));
}

export function addHoursIso(d: DateInput, hours: number): IsoInstant {
  return iso(addHours(toDate(d), hours));
}

/** Add calendar months to a London date, clamping (31 Mar + 6 → 30 Sep). */
export function addMonthsToLondonDate(d: DateInput, months: number): IsoDate {
  return londonDate(addMonths(startOfDay(toDate(d), inLondon), months, inLondon));
}

/** Whole London calendar days from `from` to `to` (positive if `to` is later). */
export function londonDaysBetween(from: DateInput, to: DateInput): number {
  return differenceInCalendarDays(toDate(to), toDate(from), inLondon);
}

/** How far through the London month we are, e.g. 0.5 on the 15th of a 30-day month. */
export function monthProgress(now: DateInput): number {
  const d = toDate(now);
  const start = startOfMonth(d, inLondon).getTime();
  const end = endOfMonth(d, inLondon).getTime() + 1;
  return (d.getTime() - start) / (end - start);
}

export function daysInLondonMonth(d: DateInput): number {
  return getDaysInMonth(startOfMonth(toDate(d), inLondon));
}

export type DueBucket = "overdue" | "today" | "upcoming";

/** Overdue = due before the start of today (London); today = due any time today. */
export function dueBucket(due: IsoInstant, now: DateInput): DueBucket {
  const today = londonDayRange(now);
  const t = Date.parse(due);
  if (t < Date.parse(today.start)) return "overdue";
  if (t < Date.parse(today.end)) return "today";
  return "upcoming";
}

const dayFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: LONDON,
  weekday: "short",
  day: "numeric",
  month: "short",
});
const timeFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: LONDON,
  hour: "2-digit",
  minute: "2-digit",
});
const ukDateFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: LONDON,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});
const longDateFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: LONDON,
  weekday: "long",
  day: "numeric",
  month: "long",
});

/** "Tue 29 Sept" */
export const formatDay = (d: DateInput) => dayFmt.format(toDate(d));
/** "14:30" */
export const formatTime = (d: DateInput) => timeFmt.format(toDate(d));
/** "29/09/2026" */
export const formatUkDate = (d: DateInput) => ukDateFmt.format(toDate(d));
/** "Tuesday 29 September" */
export const formatLongDate = (d: DateInput) => longDateFmt.format(toDate(d));

/** "29/09/2026" from a London calendar date string. */
export function formatIsoDate(date: IsoDate): string {
  const [y, m, d] = date.split("-");
  return `${d}/${m}/${y}`;
}

/** Parse an explicitly entered UK calendar date without introducing a timezone. */
export function parseUkDate(input: string): IsoDate | null {
  const value = input.trim();
  const uk = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/.exec(value);
  const storage = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value);
  const parts = uk
    ? { day: Number(uk[1]), month: Number(uk[2]), year: Number(uk[3]) }
    : storage
      ? { day: Number(storage[3]), month: Number(storage[2]), year: Number(storage[1]) }
      : null;

  if (!parts || parts.year < 1900 || parts.year > 2200 || parts.month < 1 || parts.month > 12) return null;
  const maxDay = new Date(Date.UTC(parts.year, parts.month, 0)).getUTCDate();
  if (parts.day < 1 || parts.day > maxDay) return null;
  return `${String(parts.year).padStart(4, "0")}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
}

/** Friendly relative day for due dates: "Today", "Tomorrow", "Yesterday", "3 days ago", "Tue 6 Oct". */
export function relativeDay(d: DateInput, now: DateInput): string {
  const diff = londonDaysBetween(now, d);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  if (diff < 0 && diff > -7) return `${-diff} days ago`;
  if (diff > 1 && diff < 7) return format(toDate(d), "EEEE", inLondon);
  return formatDay(d);
}

/** "Tomorrow · Tuesday 29 September", or just "Monday 21 September" when further away. */
export function dayHeading(d: DateInput, now: DateInput): string {
  const rel = relativeDay(d, now);
  const long = formatLongDate(d);
  return rel === "Today" || rel === "Tomorrow" || rel === "Yesterday" ? `${rel} · ${long}` : long;
}

/** London wall-clock date + time ("2026-10-02", "14:30") to a UTC instant. */
export function londonWallClockToIso(date: IsoDate, time: string): IsoInstant {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const start = startOfDay(new Date(Date.UTC(y, m - 1, d, 12)), inLondon);
  return iso(addHours(start, hh + mm / 60, inLondon));
}

/** The London wall-clock "HH:mm" of an instant. */
export function londonTime(d: DateInput): string {
  return format(toDate(d), "HH:mm", inLondon);
}


