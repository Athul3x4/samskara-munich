// Event registration — mirrors the join form's two-path submit: Firestore
// when src/config/firebase.ts carries a config, mailto fallback otherwise.

import type { EventItem, Ui } from '../types';

export interface EventRegistration {
  eventId: string;
  eventTitle: string;
  name: string;
  email: string;
  party: number;
  message: string;
  language: string;
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export interface RegErrors {
  name?: string;
  email?: string;
}

/** Field validation shared by the form and the tests. */
export function validateRegistration(
  name: string,
  email: string,
  t: Ui,
): RegErrors {
  const errors: RegErrors = {};
  if (!name.trim()) errors.name = t.join.errName;
  if (!EMAIL_RE.test(email.trim())) errors.email = t.join.errEmail;
  return errors;
}

/**
 * Mailto fallback body: English strings, like the legacy join email — the
 * team reads it in German/English, not Malayalam.
 */
export function eventRegEmailHref(ev: EventItem, r: Omit<EventRegistration, 'eventTitle' | 'language'>): string {
  const lines = [
    'Event: ' + ev.title.en,
    'Date: ' + ev.start + (ev.end ? ' – ' + ev.end : ''),
    'Name: ' + r.name,
    'Email: ' + r.email,
    'People: ' + r.party,
    r.message ? 'Message: ' + r.message : '',
    '',
    'Sent from the Samskara app',
  ];
  return (
    'mailto:samskara.germany@gmail.com?subject=' +
    encodeURIComponent('Event registration: ' + ev.title.en) +
    '&body=' +
    encodeURIComponent(lines.filter((l) => l).join('\n'))
  );
}