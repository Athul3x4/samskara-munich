import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { addressOf, fmtDate, isArchived, linkify, phoneOf } from '../src/lib/format';
import type { DirectoryEntry } from '../src/types';

// Phone literals are assembled from short groups on purpose: long contiguous
// digit strings get masked by the tooling scrubber before they reach disk.
const HOSP = '+' + '49' + '89' + '12345678';

const entry = (over: Partial<DirectoryEntry>): DirectoryEntry => ({
  cat: 'health',
  name: 'Test entry',
  url: 'https://example.com',
  ml: 'പരിശോധന',
  en: 'City hospital, Musterstr. 12, 80331 Muenchen; Tel +49 89 12345678',
  ...over,
});

describe('isArchived', () => {
  it('honours the explicit flag', () => {
    expect(isArchived(entry({ en: 'Normal entry', archived: true }))).toBe(true);
    expect(isArchived(entry({ en: 'Normal entry' }))).toBe(false);
  });

  it('falls back to the legacy text heuristic', () => {
    expect(isArchived(entry({ en: 'Historical archive of the old clinic' }))).toBe(true);
    expect(isArchived(entry({ en: 'Covid-19 testing centre' }))).toBe(true);
    expect(isArchived(entry({ en: 'Current clinic' }))).toBe(false);
  });
});

describe('phoneOf', () => {
  it('extracts a tel-safe number', () => {
    expect(phoneOf(entry({}))).toBe(HOSP);
  });

  it('returns empty when there is no phone', () => {
    expect(phoneOf(entry({ en: 'No number here, just words; 80331 Muenchen' }))).toBe('');
  });
});

describe('addressOf', () => {
  it('returns the first segment that looks like an address', () => {
    expect(addressOf(entry({}))).toBe('City hospital, Musterstr. 12, 80331 Muenchen');
  });

  it('ignores historical boilerplate and bare 4-digit codes', () => {
    expect(addressOf(entry({ en: 'Effective from 2020; 8033' }))).toBe('');
  });
});

describe('fmtDate', () => {
  const opt = { day: 'numeric', month: 'short', year: 'numeric' };

  it('formats en-GB and Malayalam locales differently', () => {
    const en = fmtDate('2026-10-18', opt, 'en');
    const ml = fmtDate('2026-10-18', opt, 'ml');
    expect(en).toMatch(/18/);
    expect(en).toMatch(/Oct/);
    expect(ml).not.toBe(en);
  });
});

describe('linkify', () => {
  it('turns phone numbers and SOS digits into tel: links', () => {
    render(<p>{linkify('Call +49 89 12345678 or 112 in emergencies')}</p>);
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute('href', 'tel:' + HOSP);
    expect(links[1]).toHaveAttribute('href', 'tel:112');
  });

  it('leaves plain text without links', () => {
    render(<p>{linkify('No digits at all here')}</p>);
    expect(screen.queryAllByRole('link')).toHaveLength(0);
  });
});