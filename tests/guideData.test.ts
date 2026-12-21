import { describe, expect, it } from 'vitest';
import { normalizeGuide } from '../src/lib/guideData';

const SECS = [['a', 'b', [['p', 'q']]]];

describe('normalizeGuide', () => {
  it('wraps a legacy plain array as the bavaria state', () => {
    const g = normalizeGuide(SECS);
    expect(g.states).toEqual([{ id: 'bavaria', en: 'Bavaria', ml: 'ബവേരിയ' }]);
    expect(g.byState.bavaria).toBe(SECS);
  });

  it('passes the new shape through', () => {
    const g = normalizeGuide({
      states: [{ id: 'x', en: 'X', ml: 'x' }],
      byState: { x: SECS },
    });
    expect(g.states[0].id).toBe('x');
    expect(g.byState.x).toBe(SECS);
  });

  it('degrades to empty on garbage', () => {
    for (const bad of [null, undefined, 42, 'str', {}, { states: 'no' }, { byState: 5 }]) {
      const g = normalizeGuide(bad);
      expect(g.states).toEqual([]);
      expect(g.byState).toEqual({});
    }
  });
});