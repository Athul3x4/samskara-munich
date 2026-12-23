// Mobile bottom navigation — verbatim port of the legacy <nav class="bottom">
// block (index.html lines 590-594); labels come from tabsShort like the tabs.

import { useApp } from '../state/app';
import { Icon } from './Icon';
import { INSTALLED } from '../lib/installed';

const TABS = [
  { id: 'home', icon: 'home' },
  { id: 'guide', icon: 'book' },
  { id: 'directory', icon: 'list' },
] as const;

export function BottomNav() {
  const { t, route, L, openMenu, menuOpen } = useApp();
  return (
    <nav className="bottom" aria-label="Main">
      {TABS.map(({ id, icon }, i) => (
        <a key={id} href={'#' + id} data-tab={id} aria-current={route.id === id ? 'page' : undefined}>
          <span className="ico">
            <Icon name={icon} />
          </span>
          <span>{t ? t.tabsShort[i] : ''}</span>
        </a>
      ))}
      {INSTALLED && (
        <>
          <a href="#events" data-tab="events" aria-current={route.id === 'events' ? 'page' : undefined}>
            <span className="ico">
              <Icon name="cal" />
            </span>
            <span>{L('Events', 'പരിപാടികൾ')}</span>
          </a>
          <button type="button" className="navbtn" aria-expanded={menuOpen} onClick={openMenu}>
            <span className="ico">
              <Icon name="menu" />
            </span>
            <span>{L('More', 'കൂടുതൽ')}</span>
          </button>
        </>
      )}
    </nav>
  );
}