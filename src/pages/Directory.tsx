// Directory — verbatim port of the legacy <section id="directory"> block
// (index.html lines 523-540) plus renderDirectory() (lines 864-886): search,
// category timeline (all collapsed), show-archived toggle, count, grouped/flat result lists and
// the per-row call / map / website actions.

import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { useApp } from '../state/app';
import { CAT_EMOJI, TINTS } from '../lib/constants';
import { addressOf, isArchived, phoneOf } from '../lib/format';
import { Icon } from '../components/Icon';
import type { DirectoryEntry } from '../types';
import { INSTALLED } from '../lib/installed';

function DirRow({ r }: { r: DirectoryEntry }) {
  const { t, L, cats } = useApp();
  const tel = phoneOf(r);
  const old = isArchived(r);
  // Places (family outings) can be found on the map by name alone.
  const addr =
    addressOf(r) || (r.cat === 'family' && !/location to confirm/i.test(r.en) ? r.en : '');
  const mapUrl =
    'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(r.name + ', ' + addr);
  const tint = TINTS[Object.keys(cats).indexOf(r.cat) % TINTS.length];

  return (
    <div className="row">
      <span className={'cat ' + tint} aria-hidden="true">
        {CAT_EMOJI[r.cat]}
      </span>
      <div className="body">
        <h3>
          {r.name}{' '}
          {old && t ? <span className="tag">{t.archived}</span> : null}
        </h3>
        <p>{L(r.en, r.ml)}</p>
      </div>
      <div className="actions">
        {tel && (
          <a
            className="act"
            href={'tel:' + tel}
            aria-label={t ? t.call + ' ' + r.name : undefined}
            title={t ? t.call : undefined}
          >
            <Icon name="phone" />
          </a>
        )}
        {addr && (
          <a
            className="act"
            href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t ? t.map + ' ' + r.name : undefined}
            title={t ? t.map : undefined}
          >
            <Icon name="pin" />
          </a>
        )}
        {r.url && (
          <a
            className="act"
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t ? t.web + ' ' + r.name : undefined}
            title={t ? t.web : undefined}
          >
            <Icon name="globe" />
          </a>
        )}
      </div>
    </div>
  );
}

export function Directory({ hidden }: { hidden?: boolean }) {
  const { t, lang, entries, cats } = useApp();
  const [q, setQ] = useState('');
  const [showOld, setShowOld] = useState(false);
  // Collapsible timeline: one card per category. All start collapsed, and
  // collapse again each time the page is opened (user request 2026-12-23).
  const [open, setOpenCats] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    if (!hidden) setOpenCats(new Set());
  }, [hidden]);
  const setOpen = (on: boolean, k: string) =>
    setOpenCats((prev) => {
      const s = new Set(prev);
      if (on) s.add(k);
      else s.delete(k);
      return s;
    });

  // renderDirectory(): same filter, same haystack (name + en + ml + category
  // labels). The cats[r.cat] guard only fires for data errors the legacy
  // would crash on.
  const rows = useMemo(() => {
    const needle = q.trim().toLocaleLowerCase();
    return entries.filter((r) => {
      const oldOk = showOld || !isArchived(r);
      const hay = (r.name + ' ' + r.en + ' ' + r.ml + ' ' + (cats[r.cat] || []).join(' ')).toLocaleLowerCase();
      return oldOk && hay.includes(needle);
    });
  }, [entries, cats, q, showOld]);

  // Timeline mode: with no search text every category with matches becomes a
  // timeline card; a search query falls back to the flat filtered list.
  const timelineCats = !q.trim()
    ? Object.keys(cats).filter((k) => rows.some((r) => r.cat === k))
    : [];
  const useTimeline = timelineCats.length > 0;

  return (
    <section className="page" id="directory" hidden={hidden}>
      <div className="wrap">
        <div className="page-head">
          <h1 id="dirTitle">{t ? (INSTALLED ? t.tabsShort[2] : t.tabs[2]) : ''}</h1>
        </div>
        <div className="sticky">
          <label className="search">
            <span id="searchLabel" className="sr-only">{t ? t.search : ''}</span>
            <Icon name="list" />
            <input
              id="query"
              type="search"
              value={q}
              autoComplete="off"
              enterKeyHint="search"
              placeholder={t ? t.search : undefined}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
        </div>
        <div className="dir-meta">
          <span id="count" role="status">
            {rows.length} {t ? t.count : ''}
          </span>
          <label className="toggle">
            <input
              id="archived"
              type="checkbox"
              checked={showOld}
              onChange={(e) => setShowOld(e.target.checked)}
            />
            <span className="switch" aria-hidden="true"></span>
            <span id="archivedLabel">{t ? t.showArchived : ''}</span>
          </label>
        </div>
        <div id="results" className={useTimeline ? 'acc timeline' : undefined}>
          {rows.length === 0 ? (
            <div className="card empty">{t ? t.noResults : ''}</div>
          ) : useTimeline ? (
            timelineCats.map((k, pos) => {
              const g = rows.filter((r) => r.cat === k);
              if (!g.length) return null;
              const isOpen = open.has(k);
              return (
                <div
                  className="tl-item"
                  key={k}
                  style={{ '--d': `${Math.min(pos, 8) * 70}ms` } as CSSProperties}
                >
                  <button
                    type="button"
                    className={'tl-node' + (isOpen ? ' on' : '')}
                    aria-expanded={isOpen}
                    aria-controls={'dircat-' + k}
                    aria-label={cats[k][lang === 'ml' ? 1 : 0]}
                    onClick={() => setOpen(!isOpen, k)}
                  />
                  <details
                    className="card"
                    id={'dircat-' + k}
                    open={isOpen}
                    onToggle={(e) => setOpen(e.currentTarget.open, k)}
                  >
                    <summary>
                      <span className="sum">
                        <span
                          className={
                            'emoji ' + TINTS[Object.keys(cats).indexOf(k) % TINTS.length]
                          }
                          aria-hidden="true"
                        >
                          {CAT_EMOJI[k]}
                        </span>
                        <h2>{cats[k][lang === 'ml' ? 1 : 0]}</h2>
                        <span className="count">{g.length}</span>
                        <span className="chev" aria-hidden="true">
                          <svg className="i">
                            <use href="#i-chev" />
                          </svg>
                        </span>
                      </span>
                    </summary>
                    <div className="list">
                      {g.map((r, i) => (
                        <DirRow key={r.name + i} r={r} />
                      ))}
                    </div>
                  </details>
                </div>
              );
            })
          ) : (
            <div className="card list">
              {rows.map((r, i) => (
                <DirRow key={r.name + i} r={r} />
              ))}
            </div>
          )}
        </div>
        <p id="note" className="note">
          <svg className="i" style={{ width: 16, height: 16 }}>
            <use href="#i-info" />
          </svg>
          <span>{t ? t.note : ''}</span>
        </p>
      </div>
    </section>
  );
}