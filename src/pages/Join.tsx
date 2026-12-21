// Join page — verbatim port of the legacy <section id="join"> block
// (index.html lines 543-575), renderJoin() (lines 969-981), prepareJoin()
// and the submit handler (lines 994-1020) including the exact validation
// order, honeypot, .bad field marking and the mailto/Firestore dual path.

import { useRef, useState } from 'react';
import type { FormEvent, MouseEvent } from 'react';
import { useApp } from '../state/app';
import { CCS, EXTRA, INTERESTS } from '../lib/constants';
import { normPhone } from '../lib/format';
import { joinEmailHref } from '../lib/join';
import { FIREBASE_CONFIG, saveJoinRequest } from '../config/firebase';
import { Icon } from '../components/Icon';
import type { JoinData } from '../types';

export function Join({ hidden }: { hidden?: boolean }) {
  const { t, lang, ui, joinSel, toggleInterest, clearJoinSel } = useApp();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [cc, setCc] = useState('+49');
  const [wa, setWa] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [bad, setBad] = useState<Record<string, boolean>>({});
  const [formErr, setFormErr] = useState('');
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [doneText, setDoneText] = useState('');
  const hpRef = useRef<HTMLInputElement>(null);
  const firstRef = useRef<HTMLInputElement>(null);
  const lastRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const waRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!t || sending) return;
    const j = t.join;
    setBad({});
    setFormErr('');
    // Spam bot honeypot: filled in → drop silently, like the legacy.
    if (hpRef.current?.value) return;
    const fail = (field: string, msg: string, el: HTMLElement | null) => {
      setBad((b) => ({ ...b, [field]: true }));
      setFormErr(msg);
      el?.focus();
    };
    const fn = firstName.trim();
    const ln = lastName.trim();
    const em = email.trim();
    if (!fn) return fail('first', j.errName, firstRef.current);
    if (!ln) return fail('last', j.errName, lastRef.current);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) return fail('email', j.errEmail, emailRef.current);
    const phone = normPhone(cc, wa.trim());
    if (!phone) return fail('wa', j.errWa, waRef.current);
    if (joinSel.size === 0) {
      setBad((b) => ({ ...b, interests: true }));
      setFormErr(j.errInterests);
      return;
    }
    if (!consent) return fail('consent', j.errConsent, consentRef.current);

    const data: JoinData = {
      firstName: fn,
      lastName: ln,
      email: em.toLowerCase(),
      whatsapp: phone,
      interests: [...joinSel],
      message: message.trim(),
      language: lang,
      source: 'app',
    };
    setSending(true);
    let how: 'db' | 'mail' = 'db';
    try {
      if (FIREBASE_CONFIG) {
        await saveJoinRequest(data);
      } else {
        how = 'mail';
        if (ui) location.href = joinEmailHref(data, ui);
      }
      setDoneText(how === 'db' ? j.doneDb : j.doneMail);
      setSubmitted(true);
      window.scrollTo(0, 0);
      // Legacy: f.reset(); joinSel.clear(); renderJoin();
      setFirstName('');
      setLastName('');
      setEmail('');
      setCc('+49');
      setWa('');
      setMessage('');
      setConsent(false);
      if (hpRef.current) hpRef.current.value = '';
      clearJoinSel();
    } catch {
      setFormErr(j.errSend);
    } finally {
      setSending(false);
    }
  };

  // Legacy joinDone click delegation: clicking a link shows the form again.
  const onDoneClick = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a')) setSubmitted(false);
  };

  if (!t) {
    return (
      <section className="page" id="join" hidden={hidden}>
        <div className="wrap narrow" />
      </section>
    );
  }

  const j = t.join;

  return (
    <section className="page" id="join" hidden={hidden}>
      <div className="wrap narrow">
        <div className="joinhead">
          <span className="big t-red" aria-hidden="true">
            <Icon name="join" />
          </span>
          <div>
            <h1 id="jTitle">{j.title}</h1>
            <p id="jIntro" className="lead">{j.intro}</p>
          </div>
        </div>
        <form
          className="card xcard joinform"
          id="joinForm"
          noValidate
          onSubmit={onSubmit}
          hidden={submitted}
        >
          <div className="frow2">
            <label className={'fld' + (bad.first ? ' bad' : '')}>
              <span id="lFirst">{j.first}</span>
              <input
                ref={firstRef}
                name="firstName"
                autoComplete="given-name"
                required
                maxLength={60}
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </label>
            <label className={'fld' + (bad.last ? ' bad' : '')}>
              <span id="lLast">{j.last}</span>
              <input
                ref={lastRef}
                name="lastName"
                autoComplete="family-name"
                required
                maxLength={60}
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </label>
          </div>
          <label className={'fld' + (bad.email ? ' bad' : '')}>
            <span id="lEmail">{j.email}</span>
            <input
              ref={emailRef}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              maxLength={120}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <div className={'fld' + (bad.wa ? ' bad' : '')}>
            <span id="lWa">{j.wa}</span>
            <div className="phone">
              <select
                name="cc"
                aria-label="Country code"
                id="ccSel"
                value={cc}
                onChange={(e) => setCc(e.target.value)}
              >
                {CCS.map(([v, l]) => (
                  <option key={v} value={v}>
                    {v === 'other' ? j.otherCc : l}
                  </option>
                ))}
              </select>
              <input
                ref={waRef}
                name="wa"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                required
                maxLength={20}
                placeholder="1512 3456789"
                aria-labelledby="lWa"
                value={wa}
                onChange={(e) => setWa(e.target.value)}
              />
            </div>
            <small className="hint" id="hWa">
              {j.waHint}
            </small>
          </div>
          <fieldset className={'fld' + (bad.interests ? ' bad' : '')}>
            <legend id="lInterests">{j.interests}</legend>
            <small className="hint" id="hInterests">
              {j.interestsHint}
            </small>
            <div className="chips wrapchips" id="interestChips">
              {INTERESTS.map((k) => (
                <button
                  key={k}
                  type="button"
                  className="chip"
                  data-int={k}
                  aria-pressed={joinSel.has(k)}
                  onClick={() => toggleInterest(k)}
                >
                  {k.startsWith('club-')
                    ? EXTRA[k].ico + ' ' + t.pages[k][0]
                    : j.areas[k]}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="fld">
            <span id="lMsg">{j.msg}</span>
            <textarea
              name="message"
              rows={3}
              maxLength={600}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </label>
          <label className={'consent' + (bad.consent ? ' bad' : '')}>
            <input
              ref={consentRef}
              type="checkbox"
              name="consent"
              required
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            <span id="lConsent">{j.consent}</span>
          </label>
          <input
            ref={hpRef}
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            className="hp"
            aria-hidden="true"
          />
          <p className="ferr" id="formErr" role="alert">
            {formErr}
          </p>
          <button
            className="btn primary block big"
            type="submit"
            id="jSubmit"
            disabled={sending}
          >
            {sending ? j.sending : j.submit}
          </button>
          <p className="fnote" id="jNote">
            {FIREBASE_CONFIG ? j.noteDb : j.noteMail}
          </p>
        </form>
        <div
          className="card xcard joindone"
          id="joinDone"
          hidden={!submitted}
          onClick={onDoneClick}
        >
          <span className="big t-green" aria-hidden="true">
            <Icon name="check" />
          </span>
          <h2 id="dTitle">{j.doneTitle}</h2>
          <p id="dText">{doneText}</p>
          <p className="xlinks">
            <a href="#home" id="dHome">
              {t.tabsShort[0]} →
            </a>
            <a href="#events" id="dEvents">
              {t.pages.events[0]} →
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}