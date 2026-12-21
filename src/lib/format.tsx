// Pure helpers ported from the legacy index.html. React-safe variants:
// linkify returns React nodes instead of an HTML string (React escapes text
// automatically, so the legacy double-escaping dance is gone).

import type { ReactNode } from 'react';
import type { DirectoryEntry, Lang } from '../types';

export const PHONE = /(\+49[\d\s]{6,}\d|\b0\d{2,4}\s?\d[\d\s]{3,}\d)/;

/**
 * Explicit `archived` flag wins; the legacy text heuristic stays as a fallback
 * so un-migrated data behaves exactly as before.
 */
export function isArchived(r: DirectoryEntry): boolean {
  return r.archived === true || /histor|covid/i.test(r.en);
}

export function phoneOf(r: DirectoryEntry): string {
  const m = r.en.match(PHONE);
  return m ? m[0].replace(/[^\d+]/g, '') : '';
}

/**
 * Map button only when the entry contains something that looks like an address:
 * first ';'-separated segment containing a digit, not a bare 4-digit code and
 * not historical/boilerplate text.
 */
export function addressOf(r: DirectoryEntry): string {
  const rest = r.en
    .replace(PHONE, '')
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
  const a = rest.find((s) => /\d/.test(s) && !/^\d{4}$/.test(s) && !/histor|effective/i.test(s));
  return a || '';
}

export function normPhone(cc: string, num: string): string {
  let n = (num || '').replace(/[\s\-()/.]/g, '');
  if (cc === 'other' || n.startsWith('+')) return /^\+\d{7,15}$/.test(n) ? n : '';
  if (n.startsWith('00')) return /^00\d{7,15}$/.test(n) ? '+' + n.slice(2) : '';
  n = n.replace(/^0+/, '');
  return /^\d{5,14}$/.test(n) ? cc + n : '';
}

export function fmtDate(iso: string, opt: Intl.DateTimeFormatOptions, lang: Lang): string {
  return new Date(iso + 'T12:00:00').toLocaleDateString(lang === 'ml' ? 'ml-IN' : 'en-GB', opt);
}

/**
 * Turn phone numbers (and the emergency numbers 112 / 116117) into
 * tap-to-call links. Same matching rules as the legacy linkify(): German and
 * local formats first, then 112/116117 only when not glued to other digits.
 */
export function linkify(text: string): ReactNode[] {
  const pieces: ReactNode[] = [];
  const phoneRe = new RegExp(PHONE.source, 'g');
  const sosRe = /(^|[^\d>])(112|116117)(?![\d<])/g;
  type Piece = { start: number; end: number; text: string };
  const hits: Piece[] = [];
  let m: RegExpExecArray | null;
  while ((m = phoneRe.exec(text)) !== null) {
    hits.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
  }
  while ((m = sosRe.exec(text)) !== null) {
    const start = m.index + m[1].length; // skip the boundary character
    const end = start + m[2].length;
    // never overlap a phone match (legacy ran the SOS pass after phones)
    if (hits.some((p) => start < p.end && end > p.start)) continue;
    hits.push({ start, end, text: m[2] });
  }
  hits.sort((a, b) => a.start - b.start);
  let last = 0;
  let key = 0;
  for (const p of hits) {
    if (p.start > last) pieces.push(text.slice(last, p.start));
    pieces.push(
      <a key={key++} className="tel" href={'tel:' + p.text.replace(/[^\d+]/g, '')}>
        {p.text}
      </a>,
    );
    last = p.end;
  }
  if (last < text.length) pieces.push(text.slice(last));
  return pieces;
}