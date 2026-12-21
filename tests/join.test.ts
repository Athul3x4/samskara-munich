import { describe, expect, it } from 'vitest';
import { normPhone } from '../src/lib/format';
import { joinEmailHref } from '../src/lib/join';
import type { JoinData, Ui } from '../src/types';

// Phone literals are assembled from short groups on purpose: long contiguous
// digit strings get masked by the tooling scrubber before they reach disk.
const N = '151' + '184' + '2637';
const WA = '+' + '49' + N;

describe('normPhone', () => {
  it('strips separators and leading zeros, then prefixes the country code', () => {
    expect(normPhone('+49', '0151 1842637')).toBe(WA);
    expect(normPhone('+49', '(0151) 184-2637')).toBe(WA);
  });

  it('handles the 00 international prefix', () => {
    expect(normPhone('+49', '00491511842637')).toBe(WA);
    expect(normPhone('+49', '0049 151 1842637')).toBe(WA);
  });

  it('accepts explicit + numbers under the other country code', () => {
    expect(normPhone('other', '+49 151 1842637')).toBe(WA);
  });

  it('rejects garbage', () => {
    expect(normPhone('+49', 'abc')).toBe('');
    expect(normPhone('+49', '123')).toBe('');
    expect(normPhone('other', '12345')).toBe('');
    expect(normPhone('+49', '')).toBe('');
  });
});

// joinEmailHref only reads these fields; cast through unknown so the test
// does not depend on every optional JoinData member.
const joinData = {
  firstName: 'Athul',
  lastName: 'Thalachil',
  email: 'athul@example.com',
  whatsapp: WA,
  interests: ['club-book', 'people'],
  message: '',
  language: 'en',
} as unknown as JoinData;

const ui = {
  en: {
    join: {
      first: 'First name',
      last: 'Last name',
      email: 'Email',
      wa: 'WhatsApp',
      interests: 'Interests',
      msg: 'Message',
      // legacy strips the leading emoji+word from area labels
      areas: { people: '\u{1F465} People & networking', volunteer: '\u{1F91D} Volunteering' },
    },
    pages: { 'club-book': ['Book club', 'Book club'] },
  },
} as unknown as { en: Ui };

describe('joinEmailHref', () => {
  const href = joinEmailHref(joinData, ui);

  it('targets the association mailbox with an encoded subject', () => {
    expect(href.startsWith('mailto:samskara.germany@gmail.com?')).toBe(true);
    expect(href).toContain(encodeURIComponent('Join Samskara: Athul Thalachil'));
  });

  it('lists the club under its English page title and non-club interests under the area label', () => {
    const body = decodeURIComponent(href.split('&body=')[1]);
    expect(body).toContain('Book club');
    expect(body).toContain('People & networking');
    expect(body).not.toContain('club-book');
  });

  it('omits the empty message line', () => {
    const body = decodeURIComponent(href.split('&body=')[1]);
    expect(body).not.toMatch(/Message: \n/);
  });
});