// Unit tests for the events-calendar helpers (src/lib/calendar.ts).

import { describe, expect, it } from 'vitest';
import {
  coverage,
  eventYears,
  filterEvents,
  monthCounts,
  monthGrid,
  isPastEvent,
  pastEvents,
  todayIso,
  upcomingEvents,
} from '../src/lib/calendar';
import type { EventItem } from '../src/types';

const ev = (id: string, start: string, end?: string): EventItem => ({
  id,
  start,
  end,
  title: { en: id, ml: id },
  text: { en: '', ml: '' },
});

describe('calendar helpers', () => {
  it('eventYears lists data years plus the current year, descending', () => {
    const ys = eventYears([ev('a', '2026-10-18'), ev('b', '2025-08-31')]);
    const now = new Date().getFullYear();
    expect(ys).toContain(2026);
    expect(ys).toContain(2025);
    expect(ys).toContain(now);
    expect([...ys].sort((x, y) => y - x)).toEqual(ys);
  });

  it('filterEvents respects year and month, ascending', () => {
    const list = [ev('a', '2026-10-18'), ev('b', '2026-09-17'), ev('c', '2025-08-31')];
    expect(filterEvents(list, { year: 2026, month: 'all' }).map((e) => e.id)).toEqual(['b', 'a']);
    expect(filterEvents(list, { year: 2026, month: 9 }).map((e) => e.id)).toEqual(['a']);
    expect(filterEvents(list, { year: 2025, month: 'all' }).map((e) => e.id)).toEqual(['c']);
  });

  it('monthCounts counts per month of one year', () => {
    const c = monthCounts([ev('a', '2026-10-18'), ev('b', '2026-10-01'), ev('c', '2025-01-01')], 2026);
    expect(c[9]).toBe(2);
    expect(c[0]).toBe(0);
    expect(c.reduce((s, n) => s + n, 0)).toBe(2);
  });

  it('monthGrid is Monday-first and padded to whole weeks', () => {
    const weeks = monthGrid(2026, 9); // October 2026 starts on a Thursday
    const flat = weeks.flat();
    expect(flat.length % 7).toBe(0);
    expect(weeks[0][0].day).toBeNull(); // Mon–Wed padding
    expect(flat.filter((c) => c.day !== null)).toHaveLength(31);
    expect(flat.find((c) => c.day === 1)?.iso).toBe('2026-10-01');
  });

  it('coverage spans range events across every day', () => {
    const m = coverage([ev('range', '2026-10-10', '2026-10-12')]);
    expect(m.get('2026-10-10')).toHaveLength(1);
    expect(m.get('2026-10-11')).toHaveLength(1);
    expect(m.get('2026-10-12')).toHaveLength(1);
    expect(m.get('2026-10-13')).toBeUndefined();
  });
});
describe('upcoming vs past', () => {
  const list = [
    ev('old', '2025-08-31'),
    ev('range', '2026-09-17', '2026-10-15'),
    ev('soon', '2027-01-10'),
    ev('today', '2026-12-21'),
  ];
  it('todayIso pads month and day', () => {
    expect(todayIso(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
  it('an event is past only after its last day', () => {
    expect(isPastEvent(ev('a', '2026-12-20'), '2026-12-21')).toBe(true);
    expect(isPastEvent(ev('b', '2026-12-21'), '2026-12-21')).toBe(false);
    expect(isPastEvent(ev('r', '2026-09-17', '2026-10-15'), '2026-10-15')).toBe(false);
    expect(isPastEvent(ev('r', '2026-09-17', '2026-10-15'), '2026-10-16')).toBe(true);
  });
  it('upcoming is soonest first, past is most recent first', () => {
    expect(upcomingEvents(list, '2026-12-21').map((e) => e.id)).toEqual(['today', 'soon']);
    expect(pastEvents(list, '2026-12-21').map((e) => e.id)).toEqual(['range', 'old']);
  });
});
