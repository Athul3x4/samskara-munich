import type { GuideData, GuideSection } from '../types';

/**
 * guide.json gained a state dimension (2026-12-21): the plain section array
 * became { states: [...], byState: { stateId: sections } }. An offline PWA
 * cache or an older deploy can still serve the bare array, so accept both
 * shapes here — the array form is Bavaria, the only state today.
 */
export function normalizeGuide(raw: unknown): GuideData {
  if (Array.isArray(raw)) {
    return {
      states: [{ id: 'bavaria', en: 'Bavaria', ml: 'ബവേരിയ' }],
      byState: { bavaria: raw as GuideSection[] },
    };
  }
  const d = (raw ?? {}) as Partial<GuideData>;
  if (!Array.isArray(d.states) || !d.byState || typeof d.byState !== 'object') {
    return { states: [], byState: {} };
  }
  return { states: d.states, byState: d.byState as Record<string, GuideSection[]> };
}