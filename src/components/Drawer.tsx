// Scrim + slide-in drawer — verbatim port of the legacy #scrim/#drawer block
// (index.html lines 441-453) with the renderMenu() row builder and the
// openMenu/closeMenu animation timing (rAF for .open/.show, 250 ms before
// the hidden attribute comes back).

import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { useApp } from '../state/app';
import { CLUBS, EXTRA } from '../lib/constants';
import { Icon } from './Icon';

interface RowProps {
  id: string;
  ico: string;
  tint: string;
  label: string;
  isSvg?: boolean;
  currentId: string;
}

/** Legacy row(): <a class="drow" href="#id" data-go="id"><span class="dico …">…</span>label</a> */
function MenuRow({ id, ico, tint, label, isSvg, currentId }: RowProps) {
  return (
    <a className="drow" href={'#' + id} data-go={id} aria-current={id === currentId ? 'page' : undefined}>
      <span className={'dico ' + tint}>{isSvg ? <Icon name={ico} /> : ico}</span>
      {label}
    </a>
  );
}

export function Drawer() {
  const { t, route, menuOpen, closeMenu, toggleTheme, dark } = useApp();
  // present = element mounted (legacy hidden attribute); shown = .open/.show
  // classes applied on the next frame so the CSS transition can run.
  const [present, setPresent] = useState(false);
  const [shown, setShown] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);

  // Focus trap (hardening): while the drawer is open, Tab cycles inside it.
  useEffect(() => {
    if (!menuOpen) return;
    const el = drawerRef.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const focusables = el.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !el.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  useEffect(() => {
    if (menuOpen) {
      setPresent(true);
      const raf = requestAnimationFrame(() => setShown(true));
      // openMenu(): move focus into the dialog shortly after it appears.
      const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 50);
      return () => {
        cancelAnimationFrame(raf);
        window.clearTimeout(focusTimer);
      };
    }
    setShown(false);
    const hide = window.setTimeout(() => setPresent(false), 250);
    return () => window.clearTimeout(hide);
  }, [menuOpen]);

  // openMenu()/closeMenu() freeze the page behind the drawer.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
  }, [menuOpen]);

  // drawerNav click: navigating to the page you are already on just closes.
  const onNavClick = (e: MouseEvent) => {
    const a = (e.target as HTMLElement).closest('[data-go]');
    if (a && (a as HTMLElement).dataset.go === route.id) closeMenu();
  };

  return (
    <>
      <div
        id="scrim"
        className={'scrim' + (shown ? ' show' : '')}
        hidden={!present}
        onClick={() => closeMenu()}
      />
      <aside id="drawer" ref={drawerRef} className={'drawer' + (shown ? ' open' : '')} hidden={!present} aria-label={t ? t.menu : undefined}>
        <div className="drawer-head">
          <strong id="menuTitle">{t ? t.menu : ''}</strong>
          <button type="button" id="menuClose" className="iconbtn" ref={closeRef} aria-label={t ? t.close : undefined} onClick={() => closeMenu()}>
            <Icon name="x" />
          </button>
        </div>
        <nav id="drawerNav" className="drawer-nav" onClick={onNavClick}>
          {t && (
            <>
              <div className="grp">{t.explore}</div>
              <MenuRow id="home" ico="home" tint="t-red" label={t.tabsShort[0]} isSvg currentId={route.id} />
              <MenuRow id="guide" ico="book" tint="t-green" label={t.tabs[1]} isSvg currentId={route.id} />
              <MenuRow id="directory" ico="list" tint="t-gold" label={t.tabsShort[2]} isSvg currentId={route.id} />
              <div className="grp">{t.more}</div>
              <MenuRow id="events" ico={EXTRA.events.ico} tint={EXTRA.events.tint} label={t.pages.events[0]} currentId={route.id} />
              <div className="grp">{t.clubs}</div>
              {CLUBS.map((k) => (
                <MenuRow key={k} id={k} ico={EXTRA[k].ico} tint={EXTRA[k].tint} label={t.pages[k][0]} currentId={route.id} />
              ))}
              <div className="grp"></div>
              <MenuRow id="about" ico={EXTRA.about.ico} tint={EXTRA.about.tint} label={t.pages.about[0]} currentId={route.id} />
              <MenuRow id="contact" ico={EXTRA.contact.ico} tint={EXTRA.contact.tint} label={t.pages.contact[0]} currentId={route.id} />
            </>
          )}
        </nav>
        <div className="drawer-foot">
          <button type="button" id="themeRow" className="drow" onClick={toggleTheme}>
            <span className="dico t-gold">
              <svg className="i moon">
                <use href="#i-moon" />
              </svg>
              <svg className="i sun">
                <use href="#i-sun" />
              </svg>
            </span>
            <span id="themeRowLabel">{t ? (dark ? t.themeLight : t.themeDark) : ''}</span>
          </button>
          <a id="joinMenu" className="btn primary block" href="#join">
            <Icon name="join" />
            <span>{t ? t.join.cta : ''}</span>
          </a>
          <a
            id="loginBtn"
            className="btn ghost block"
            href="#login"
            onClick={() => {
              // Already on the login page? Just close the menu.
              if (route.id === 'login') closeMenu();
            }}
          >
            <Icon name="user" />
            <span>{t ? t.login : ''}</span>
          </a>
        </div>
      </aside>
    </>
  );
}