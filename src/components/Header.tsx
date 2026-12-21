// Top app bar — verbatim port of the legacy <header class="top"> block
// (index.html lines 421-439) plus the bindings render()/renderMenu() apply:
// tab labels from tabsShort, aria-pressed on the language segment, theme and
// menu button labels/aria state.

import { useApp } from '../state/app';
import { Icon } from './Icon';

const TABS = [
  { id: 'home', icon: 'home' },
  { id: 'guide', icon: 'book' },
  { id: 'directory', icon: 'list' },
] as const;

export function Header() {
  const { t, lang, setLang, route, dark, toggleTheme, openMenu, menuOpen } = useApp();
  // updateThemeBtn(): the label describes the action, like the legacy button.
  const themeLabel = t ? (dark ? t.lightMode : t.darkMode) : undefined;

  return (
    <header className="top">
      <div className="wrap">
        <a className="brand" href="#home" aria-label="Samskara Germany e.V.">
          <img src="samskara_site_t_logo-100x100.png" alt="" width={34} height={34} />
          <span className="wordmark">
            <span className="wm"><b className="wm-s">Samskara</b> <b className="wm-g">Germany</b> <i className="wm-ev">e.V.</i></span>
            <small className="brand-tag">Progressive<i>·</i>Secular<i>·</i>Inclusive</small>
          </span>
        </a>
        <nav className="tabs" aria-label="Main">
          {TABS.map(({ id, icon }, i) => (
            <a key={id} href={'#' + id} data-tab={id} aria-current={route.id === id ? 'page' : undefined}>
              <Icon name={icon} />
              <span>{t ? t.tabsShort[i] : ''}</span>
            </a>
          ))}
        </nav>
        <div className="seg" id="langGroup" role="group" aria-label="Language">
          <button type="button" data-lang="en" lang="en" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
            EN
          </button>
          <button type="button" data-lang="ml" lang="ml" aria-pressed={lang === 'ml'} onClick={() => setLang('ml')}>
            മല
          </button>
        </div>
        <button
          type="button"
          id="themeBtn"
          className="iconbtn"
          aria-pressed={dark}
          aria-label={themeLabel}
          title={themeLabel}
          onClick={toggleTheme}
        >
          <svg className="i moon">
            <use href="#i-moon" />
          </svg>
          <svg className="i sun">
            <use href="#i-sun" />
          </svg>
        </button>
        <button
          type="button"
          id="menuBtn"
          className="iconbtn"
          aria-controls="drawer"
          aria-expanded={menuOpen}
          aria-label={t ? t.menu : undefined}
          title={t ? t.menu : undefined}
          onClick={openMenu}
        >
          <Icon name="menu" />
        </button>
      </div>
    </header>
  );
}