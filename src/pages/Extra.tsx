// Extra pages — verbatim port of renderExtra() (index.html lines 736-782):
// events, the six clubs, about, contact and login, including the photo
// carousel, the club grid and the contact rows.

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useApp } from '../state/app';
import { CLUBS, EXTRA } from '../lib/constants';
import {
  coverage,
  eventYears,
  filterEvents,
  monthCounts,
  monthGrid,
  monthLabel,
  weekdayLabels,
  todayIso,
  isPastEvent,
  upcomingEvents,
  pastEvents,
} from '../lib/calendar';
import { fmtDate } from '../lib/format';
import { EventCard } from '../components/EventCard';
import { EventRegForm } from '../components/EventRegForm';
import { Carousel } from '../components/Carousel';
import { Gallery } from '../components/Gallery';
import { Icon } from '../components/Icon';
import type { EventItem } from '../types';
import { INSTALLED } from '../lib/installed';

export function Extra({ hidden }: { hidden?: boolean }) {
  const { t, route, events, clubMedia, lang } = useApp();
  const id = route.id;
  const def = EXTRA[id];
  const contactLinksRef = useRef<HTMLParagraphElement>(null);
  // events calendar (year/month filters, list vs calendar view, registration)
  const [view, setView] = useState<'list' | 'cal'>('list');
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [month, setMonth] = useState<number | 'all'>('all');
  const [day, setDay] = useState<string | null>(null);
  const [openReg, setOpenReg] = useState<string | null>(null);

  // coverOf(): the club's first photo, otherwise the first event photo.
  const coverOf = (k: string): string => {
    const m = clubMedia[k];
    if (m && m.images && m.images.length) return m.images[0];
    const ev = events.find((v) => v.club === k && v.img);
    return ev && ev.img ? ev.img : '';
  };

  // clubPhotos(): the club's photos + that club's event photos, deduplicated.
  const clubPhotos = (k: string): string[] => {
    const m = clubMedia[k];
    const l = m && m.images ? [...m.images] : [];
    events.forEach((e) => {
      if (e.club === k && e.img) l.push(e.img as string);
    });
    return [...new Set(l)];
  };

  // The legacy contact page ships style="margin-top:0!important" inline;
  // React cannot express !important in a style object, so set it via CSSOM.
  useEffect(() => {
    if (id === 'contact' && contactLinksRef.current) {
      contactLinksRef.current.style.setProperty('margin-top', '0', 'important');
    }
  }, [id]);

  if (!t || !def) {
    return (
      <section className="page" id="extra" hidden={hidden}>
        <div className="homegal clubgal" aria-hidden="true" hidden />
        <div className="wrap" id="extraContent" />
      </section>
    );
  }

  const [title, text, extra] = t.pages[id];
  const info = t.clubInfo ? t.clubInfo[id] : undefined;
  const sessions = events.filter((v) => v.club === id);
  const soon = (def.club && !info && !sessions.length) || id === 'about' || id === 'login';
  const pics = def.club ? clubPhotos(id) : [];

  const head = (
    <div className="xhead">
      <span className={'big ' + def.tint} aria-hidden="true">
        {def.ico}
      </span>
      <div>
        <h1>{title}</h1>
        {soon && <span className="pill t-gold">{t.comingSoon}</span>}
      </div>
    </div>
  );

  let body: ReactNode = null;

  if (id === 'events') {
    const today = todayIso();
    const upcoming = upcomingEvents(events, today);
    const past = pastEvents(events, today);
    // list view filters only the past archive; the calendar filters everything
    const years = view === 'list' ? eventYears(past) : eventYears(events);
    const list =
      view === 'list'
        ? filterEvents(past, { year, month }).reverse() // most recent first
        : filterEvents(events, { year, month });
    const cov = coverage(events);
    const card = (ev: EventItem) => (
      <EventCard
        key={ev.id}
        ev={ev}
        footer={
          isPastEvent(ev, today) ? undefined : openReg === ev.id ? (
            <EventRegForm ev={ev} onClose={() => setOpenReg(null)} />
          ) : (
            <button type="button" className="regbtn" onClick={() => setOpenReg(ev.id)}>
              {t.cal.register}
            </button>
          )
        }
      />
    );
    const viewSwitch = (
      <div className="calbar">
        <div className="seg" role="group" aria-label={t.cal.list + ' / ' + t.cal.calendar}>
          <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}>
            {t.cal.list}
          </button>
          <button type="button" aria-pressed={view === 'cal'} onClick={() => setView('cal')}>
            {t.cal.calendar}
          </button>
        </div>
      </div>
    );
    const controls = (
      <div className="calbar">
        <div className="chips" role="group" aria-label={t.cal.year}>
          {years.map((y) => (
            <button
              key={y}
              type="button"
              className="chip"
              aria-pressed={y === year}
              onClick={() => {
                setYear(y);
                setDay(null);
              }}
            >
              {y}
            </button>
          ))}
        </div>
        <div className="chips" role="group" aria-label={t.cal.month}>
          <button
            type="button"
            className="chip"
            aria-pressed={month === 'all'}
            onClick={() => {
              setMonth('all');
              setDay(null);
            }}
          >
            {t.cal.allMonths}
          </button>
          {Array.from({ length: 12 }, (_, m) => (
            <button
              key={m}
              type="button"
              className="chip"
              aria-pressed={month === m}
              onClick={() => {
                setMonth(m);
                setDay(null);
              }}
            >
              {monthLabel(m, lang)}
            </button>
          ))}
        </div>
      </div>
    );

    let body2: ReactNode;
    if (view === 'list') {
      const upcomingBlock = (
        <>
          <p className="label">{t.upcoming}</p>
          {upcoming.length ? (
            <div className="evlist">{upcoming.map(card)}</div>
          ) : (
            <div className="card xempty">
              <div className="big">🗓️</div>
              {t.pages.events[2]}
            </div>
          )}
        </>
      );
      let pastList: ReactNode;
      if (!list.length) {
        pastList = (
          <div className="card xempty">
            <div className="big">🗓️</div>
            {t.cal.noEvents}
          </div>
        );
      } else if (month === 'all') {
        // complete-year list, grouped under month headings
        const groups = new Map<number, EventItem[]>();
        list.forEach((ev) => {
          const m = Number(ev.start.slice(5, 7)) - 1;
          const l = groups.get(m);
          if (l) l.push(ev);
          else groups.set(m, [ev]);
        });
        pastList = (
          <>
            {[...groups.entries()].map(([m, evs]) => (
              <div key={m}>
                <p className="sublabel">
                  {monthLabel(m, lang)} {year}
                </p>
                <div className="evlist past">{evs.map(card)}</div>
              </div>
            ))}
          </>
        );
      } else {
        pastList = <div className="evlist past">{list.map(card)}</div>;
      }
      body2 = (
        <>
          {upcomingBlock}
          {past.length > 0 &&
            (INSTALLED ? (
              <details className="card pastfold">
                <summary>
                  <span>{t.pastEvents}</span>
                  <span className="cnt">{past.length}</span>
                  <svg className="i chev">
                    <use href="#i-chev" />
                  </svg>
                </summary>
                {controls}
                {pastList}
              </details>
            ) : (
              <>
                <p className="label">{t.pastEvents}</p>
                {controls}
                {pastList}
              </>
            ))}
        </>
      );
    } else if (month === 'all') {
      // complete-year map: one tile per month with its event count
      const counts = monthCounts(events, year);
      body2 = (
        <div className="cayear">
          {counts.map((n, m) => (
            <button
              key={m}
              type="button"
              className={'calmonth' + (n ? ' has' : '')}
              onClick={() => setMonth(m)}
            >
              <b>{monthLabel(m, lang)}</b>
              <span>{n || '–'}</span>
            </button>
          ))}
        </div>
      );
    } else {
      const weeks = monthGrid(year, month);
      const dayList = day ? cov.get(day) ?? [] : [];
      body2 = (
        <>
          <div className="calgrid" role="grid" aria-label={monthLabel(month, lang) + ' ' + year}>
            <div className="calhead">
              {weekdayLabels(lang).map((w) => (
                <span key={w}>{w}</span>
              ))}
            </div>
            {weeks.flat().map((c, i) => {
              if (c.day === null || !c.iso)
                return <span key={'pad' + i} className="calcell pad" aria-hidden="true" />;
              const n = (cov.get(c.iso) ?? []).length;
              return (
                <button
                  key={c.iso}
                  type="button"
                  className={'calcell' + (n ? ' has' : '') + (day === c.iso ? ' sel' : '')}
                  aria-pressed={day === c.iso}
                  onClick={() => setDay(day === c.iso ? null : c.iso)}
                >
                  <b>{c.day}</b>
                  {n > 0 && <i>{n}</i>}
                </button>
              );
            })}
          </div>
          {day && (
            <>
              <p className="label">
                {t.cal.dayEvents}
                {': '}
                {fmtDate(day, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }, lang)}
              </p>
              {dayList.length ? (
                <div className="evlist">{dayList.map(card)}</div>
              ) : (
                <div className="card xempty">{t.cal.noEvents}</div>
              )}
            </>
          )}
        </>
      );
    }
    body = (
      <>
        <p className="lead evintro" style={{ marginBottom: 8 }}>
          {text}
        </p>
        {viewSwitch}
        {view === 'cal' && controls}
        {body2}
      </>
    );
  } else if (def.club) {
    const m = clubMedia[id] || {};
    const imgs = m.images || [];
    if (info) {
      body = (
        <>
          <div className="card xcard">
            <h2 className="clubtitle">{info.title}</h2>
            {info.paras.map((x, i) => (
              <p key={i}>{x}</p>
            ))}
            {info.sections && (
              <div className="csecs">
                {info.sections.map(([h, x], i) => (
                  <div className="csec" key={i}>
                    <h3>{h}</h3>
                    <p>{x}</p>
                  </div>
                ))}
              </div>
            )}
            {info.closing && <blockquote className="closing">{info.closing}</blockquote>}
            {m.phone && (
              <p className="enq">
                {t.enquiries + ': '}
                <a className="tel" href={'tel:' + m.phone.replace(/[^\d+]/g, '')}>
                  {m.phone}
                </a>
              </p>
            )}
            <p className="clubjoin">
              <a className="btn primary" href={'#join?i=' + id}>
                <Icon name="join" />
                {t.join.clubCta}
              </a>
            </p>
            <p className="xlinks">
              <a href="#contact">{t.contactUs} →</a>
              <a href={m.url} target="_blank" rel="noopener">
                {t.moreOnSite} ↗
              </a>
            </p>
          </div>
          {imgs.length > 0 && (
            <>
              <p className="label">{t.photos}</p>
              <Carousel imgs={imgs} alt={title} />
            </>
          )}
        </>
      );
    } else {
      body = (
        <div className="card xcard">
          <p>{text}</p>
          {sessions.length === 0 && <p style={{ color: 'var(--muted)' }}>{t.clubSoon}</p>}
          <p className="clubjoin">
            <a className="btn primary" href={'#join?i=' + id}>
              <Icon name="join" />
              {t.join.clubCta}
            </a>
          </p>
          <p className="xlinks">
            <a href="#contact">{t.contactUs} →</a>
          </p>
        </div>
      );
    }
    body = (
      <>
        {body}
        {sessions.length > 0 && (
          <>
            <p className="label">{t.pastSession}</p>
            <div className="evlist past">
              {sessions.map((ev) => (
                <EventCard key={ev.id} ev={ev} />
              ))}
            </div>
          </>
        )}
        <p className="label">{t.otherClubs}</p>
        <div className="clubgrid">
          {CLUBS.filter((k) => k !== id).map((k) => {
            const cover = coverOf(k);
            return (
              <a
                key={k}
                className={'card' + (cover ? ' photocard' : '')}
                style={cover ? ({ '--img': "url('" + cover + "')" } as CSSProperties) : undefined}
                href={'#' + k}
              >
                <span className={'dico ' + EXTRA[k].tint}>{EXTRA[k].ico}</span>
                {t.pages[k][0]}
              </a>
            );
          })}
        </div>
      </>
    );
  } else if (id === 'contact') {
    const c = t.contact;
    // The displayed number is the source of truth; the tel: href is derived
    // from it exactly like the legacy markup (digits and + only).
    const telHref = (v: string) => 'tel:' + v.replace(/[^\d+]/g, '');
    const row = (
      ico: string,
      tint: string,
      label: string,
      val: string,
      href: string,
      ext?: boolean,
    ) => (
      <a className="card crow" href={href} {...(ext ? { target: '_blank', rel: 'noopener' } : {})}>
        <span className={'dico ' + tint}>{ico}</span>
        <span>
          <small>{label}</small>
          <b>{val}</b>
        </span>
        <svg className="i arrow">
          <use href="#i-arrow" />
        </svg>
      </a>
    );
    body = (
      <>
        <p className="lead" style={{ marginBottom: 16 }}>
          {text}
        </p>
        <div className="clist">
          {row('📞', 't-green', c.phone, '+49 173 6818499', telHref('+49 173 6818499'))}
          {row(
            '✉️',
            't-gold',
            c.email,
            'samskara.germany@gmail.com',
            'mailto:samskara.germany@gmail.com',
          )}
          {row(
            '💬',
            't-green',
            c.whatsapp,
            c.join,
            'https://chat.whatsapp.com/CxvSmUSlTbOD2g0F6UJjZK',
            true,
          )}
          {row('🎵', 't-red', c.clubsLine, '+49 1515 1842637', telHref('+49 1515 1842637'))}
        </div>
        <p className="label">Samskara Germany e.V.</p>
        <p className="xlinks" ref={contactLinksRef}>
          <a href="https://samskara-germany.de/" target="_blank" rel="noopener">
            samskara-germany.de ↗
          </a>
          <a href="https://samskara-germany.de/impressum/" target="_blank" rel="noopener">
            {c.impressum} ↗
          </a>
        </p>
      </>
    );
  } else if (id === 'about') {
    body = (
      <div className="card xcard">
        <p>{text}</p>
        <p style={{ color: 'var(--muted)' }}>{extra}</p>
        <p className="xlinks">
          <a href="#contact">{t.contactUs} →</a>
          <a href="https://samskara-germany.de/" target="_blank" rel="noopener">
            {t.visit} ↗
          </a>
        </p>
      </div>
    );
  } else {
    // login
    body = (
      <div className="card xcard">
        <p>{text}</p>
        <button className="btn primary" type="button" disabled>
          {t.login} · {t.comingSoon}
        </button>
      </div>
    );
  }

  return (
    <section className={'page' + (pics.length > 0 ? ' with-gal' : '')} id="extra" hidden={hidden}>
      <Gallery id="extraGal" list={pics} className="homegal clubgal" />
      <div className="wrap" id="extraContent">
        {head}
        {body}
      </div>
    </section>
  );
}