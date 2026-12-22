// Pure calendar helpers for the events page — no React, no DOM, so the
// filtering/grid logic stays unit-testable (tests/calendar.test.ts).

import type { EventItem } from '../types';

/** A calendar filter: a year plus a month (0-based) or 'all' months. */
export interface CalFilter {
  year: number;
  month: number | 'all';
}

const pad = (n: number): string => String(n).padStart(2, '0');

/** ISO 'YYYY-MM-DD' for a calendar day (month is 0-based). */
export function isoOf(year: number, month: number, day: number): string {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

/**
 * Years worth offering in the picker: every year the events data mentions,
 * plus the current year (which may have no events yet). Descending order.
 */
export function eventYears(events: EventItem[]): number[] {
  const years = new Set<number>(events.map((e) => Number(e.start.slice(0, 4))));
  years.add(new Date().getFullYear());
  return [...years].sort((a, b) => b - a);
}

/** Events inside the filter, ascending by start date. Range events count by
 * their start date — the calendar grid is the place to see coverage. */
export function filterEvents(events: EventItem[], f: CalFilter): EventItem[] {
  const y = String(f.year);
  const m = f.month === 'all' ? null : pad(f.month + 1);
  return events
    .filter((e) => e.start.startsWith(y + '-') && (m === null || e.start.slice(5, 7) === m))
    .sort((a, b) => a.start.localeCompare(b.start));
}

/** Per-month event counts for one year, for the complete-year map. */
export function monthCounts(events: EventItem[], year: number): number[] {
  const counts = new Array<number>(12).fill(0);
  for (const e of events) {
    if (!e.start.startsWith(String(year) + '-')) continue;
    const m = Number(e.start.slice(5, 7)) - 1;
    if (m >= 0 && m < 12) counts[m] += 1;
  }
  return counts;
}

export interface CalCell {
  day: number | null;
  iso: string | null;
}

/** Monday-first week grid of a month (0-based month), padded to whole weeks. */
export function monthGrid(year: number, month: number): CalCell[][] {
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7; // Mon = 0
  const days = new Date(year, month + 1, 0).getDate();
  const cells: CalCell[] = [];
  for (let i = 0; i < firstWeekday; i += 1) cells.push({ day: null, iso: null });
  for (let d = 1; d <= days; d += 1) cells.push({ day: d, iso: isoOf(year, month, d) });
  while (cells.length % 7 !== 0) cells.push({ day: null, iso: null });
  const weeks: CalCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/**
 * Every date an event covers (start..end inclusive), so range events light
 * up their whole span in the grid. Returns an empty map entry per day only
 * when an event exists; keys are ISO dates.
 */
export function coverage(events: EventItem[]): Map<string, EventItem[]> {
  const map = new Map<string, EventItem[]>();
  const add = (iso: string, ev: EventItem) => {
    const l = map.get(iso);
    if (l) l.push(ev);
    else map.set(iso, [ev]);
  };
  for (const ev of events) {
    const start = new Date(ev.start + 'T12:00:00');
    const end = ev.end ? new Date(ev.end + 'T12:00:00') : start;
    const span = Math.min(400, Math.round((end.getTime() - start.getTime()) / 86400000));
    for (let i = 0; i <= span; i += 1) {
      const d = new Date(start.getTime() + i * 86400000);
      add(isoOf(d.getFullYear(), d.getMonth(), d.getDate()), ev);
    }
  }
  return map;
}

/** Localized short month label (Jan / ഫെബ്രു …) via Intl, no data needed. */
export function monthLabel(month: number, lang: 'en' | 'ml'): string {
  return new Intl.DateTimeFormat(lang === 'ml' ? 'ml-IN' : 'en-GB', { month: 'short' }).format(
    new Date(2026, month, 1),
  );
}

/** Localized narrow weekday label, Monday first (Mo / തി …). */
export function weekdayLabels(lang: 'en' | 'ml'): string[] {
  const fmt = new Intl.DateTimeFormat(lang === 'ml' ? 'ml-IN' : 'en-GB', { weekday: 'narrow' });
  const base = new Date(2026, 0, 5); // a Monday
  const out: string[] = [];
  for (let i = 0; i < 7; i += 1) {
    out.push(fmt.format(new Date(base.getTime() + i * 86400000)));
  }
  return out;
}
/** Today's local date as ISO 'YYYY-MM-DD'. */
export function todayIso(now: Date = new Date()): string {
  return isoOf(now.getFullYear(), now.getMonth(), now.getDate());
}

/** An event is past once its last day (end, or start) is before today. */
export function isPastEvent(ev: EventItem, today: string = todayIso()): boolean {
  return (ev.end || ev.start) < today;
}

/** Upcoming (incl. ongoing) events, soonest first. */
export function upcomingEvents(events: EventItem[], today: string = todayIso()): EventItem[] {
  return events.filter((e) => !isPastEvent(e, today)).sort((a, b) => a.start.localeCompare(b.start));
}

/** Past events, most recent first. */
export function pastEvents(events: EventItem[], today: string = todayIso()): EventItem[] {
  return events.filter((e) => isPastEvent(e, today)).sort((a, b) => b.start.localeCompare(a.start));
}
