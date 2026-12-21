// Event card — verbatim port of the legacy eventCard() (index.html lines
// 728-735): date tile, meta line (when · time · place), title, text and the
// optional details link. Bilingual fields go through the same T() the legacy
// used (object → indexed by language, plain string → as-is).

import { useApp } from '../state/app';
import type { ReactNode } from 'react';
import { fmtDate } from '../lib/format';
import type { EventItem } from '../types';

export function EventCard({ ev, footer }: { ev: EventItem; footer?: ReactNode }) {
  const { t, lang } = useApp();
  if (!t) return null;
  const T = (v: unknown): string =>
    v && typeof v === 'object' ? String((v as Record<string, string>)[lang] ?? '') : String(v ?? '');

  const d = new Date(ev.start + 'T12:00:00');
  const when = ev.end
    ? fmtDate(ev.start, { day: 'numeric', month: 'short' }, lang) +
      ' – ' +
      fmtDate(ev.end, { day: 'numeric', month: 'short', year: 'numeric' }, lang)
    : fmtDate(ev.start, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }, lang);
  const meta = [when, T(ev.time), T(ev.place)].filter(Boolean).join(' · ');

  return (
    <article className={ev.img ? 'card ev has-img' : 'card ev'}>
      {ev.img && <img className="evimg" src={ev.img} alt="" loading="lazy" decoding="async" />}
      <div className="evrow">
        <div className="evdate t-gold">
          <b>{d.getDate()}</b>
          <span>{fmtDate(ev.start, { month: 'short' }, lang)}</span>
          <small>{d.getFullYear()}</small>
        </div>
        <div className="evbody">
          <h3>{T(ev.title)}</h3>
          <p className="evmeta">{meta}</p>
          <p>{T(ev.text)}</p>
          {ev.url && (
            <a href={ev.url} target="_blank" rel="noopener">
              {t.details} ↗
            </a>
          )}
        </div>
      </div>
      {footer && <div className="evfoot">{footer}</div>}
    </article>
  );
}