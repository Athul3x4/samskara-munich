// Event registration form — same two-path submit as the join form:
// Firestore when src/config/firebase.ts carries a config, mailto fallback
// otherwise. Reuses the .fld field styling from the join form.

import { useState } from 'react';
import type { FormEvent } from 'react';
import { useApp } from '../state/app';
import { FIREBASE_CONFIG, saveEventRegistration } from '../config/firebase';
import { eventRegEmailHref, validateRegistration } from '../lib/eventReg';
import type { EventItem } from '../types';

export function EventRegForm({ ev, onClose }: { ev: EventItem; onClose: () => void }) {
  const { t, lang } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [party, setParty] = useState('1');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [sent, setSent] = useState<'idle' | 'db' | 'mail' | 'err'>('idle');
  if (!t) return null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validateRegistration(name, email, t);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const base = {
      eventId: ev.id,
      name: name.trim(),
      email: email.trim(),
      party: Number(party),
      message: message.trim(),
    };
    if (FIREBASE_CONFIG) {
      try {
        await saveEventRegistration({ ...base, eventTitle: ev.title.en, language: lang });
        setSent('db');
      } catch {
        setSent('err');
      }
      return;
    }
    window.location.href = eventRegEmailHref(ev, base);
    setSent('mail');
  };

  if (sent !== 'idle') {
    return (
      <div className="regform" role="status">
        <p>
          {sent === 'db'
            ? t.cal.regDoneDb
            : sent === 'mail'
              ? t.cal.regDoneMail
              : t.cal.regErrSend}
        </p>
        <button type="button" className="btn ghost" onClick={onClose}>
          {t.cal.regCancel}
        </button>
      </div>
    );
  }

  return (
    <form className="regform" onSubmit={submit} noValidate>
      <h4>{t.cal.regTitle}</h4>
      <div className="reggrid">
        <label className={'fld' + (errors.name ? ' bad' : '')}>
          <span>{t.cal.regName}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          {errors.name && <em className="err">{errors.name}</em>}
        </label>
        <label className={'fld' + (errors.email ? ' bad' : '')}>
          <span>{t.cal.regEmail}</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
          {errors.email && <em className="err">{errors.email}</em>}
        </label>
        <label className="fld">
          <span>{t.cal.regParty}</span>
          <select value={party} onChange={(e) => setParty(e.target.value)}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label className="fld">
          <span>{t.join.msg}</span>
          <textarea rows={2} value={message} onChange={(e) => setMessage(e.target.value)} />
        </label>
      </div>
      <p className="regbtns">
        <button type="submit" className="btn primary">
          {t.cal.regSend}
        </button>
        <button type="button" className="btn ghost" onClick={onClose}>
          {t.cal.regCancel}
        </button>
      </p>
    </form>
  );
}