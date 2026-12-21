// Single app-state context — mirrors the legacy module-level state
// (lang, ui, data, guide, cats, cat, events, clubMedia, joinSel, lightbox,
// drawer) so every page keeps working exactly like the original script.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type {
  Categories,
  ClubMediaEntry,
  DirectoryEntry,
  EventItem,
  GuideData,
  Lang,
  LoadStatus,
  Ui,
} from '../types';
import { normalizeGuide } from '../lib/guideData';
import { EXTRA, INTERESTS } from '../lib/constants';
import { parseHash, useHashRoute } from '../lib/hash';
import type { Route } from '../lib/hash';

export type View = 'home' | 'guide' | 'directory' | 'join' | 'extra';

interface AppState {
  // i18n
  lang: Lang;
  setLang: (l: Lang) => void;
  /** L('en text', 'ml text') — the legacy L() helper. */
  L: (en: string, ml: string) => string;
  /** Strings for the active language (null until the JSON files load). */
  t: Ui | null;
  /** Both language bundles — the join mailto always uses the English one. */
  ui: { en: Ui; ml: Ui } | null;
  // theme
  dark: boolean;
  toggleTheme: () => void;
  // data
  status: LoadStatus;
  guide: GuideData;
  entries: DirectoryEntry[];
  cats: Categories;
  events: EventItem[];
  clubMedia: Record<string, ClubMediaEntry>;
  // routing
  route: Route;
  view: View;
  // drawer menu
  menuOpen: boolean;
  openMenu: () => void;
  closeMenu: (silent?: boolean) => void;
  // join form interests
  joinSel: Set<string>;
  toggleInterest: (k: string) => void;
  clearJoinSel: () => void;
  // photo lightbox
  lightbox: { imgs: string[]; index: number } | null;
  openLightbox: (imgs: string[], index: number) => void;
  closeLightbox: () => void;
}

const Ctx = createContext<AppState | null>(null);

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside <AppProvider>');
  return v;
}

export function AppProvider({ children }: { children: ReactNode }) {
  // ---- language (legacy: read once in load(), persisted on switch) ----
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      return localStorage.getItem('samskara-language') === 'ml' ? 'ml' : 'en';
    } catch {
      return 'en';
    }
  });
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem('samskara-language', l);
    } catch {
      /* private mode — ignore, like the legacy try/catch */
    }
  }, []);
  const L = useCallback((en: string, ml: string) => (lang === 'ml' ? ml : en), [lang]);

  // ---- theme (bootstrap script in index.html may have set data-theme) ----
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark');
  const toggleTheme = useCallback(() => setDark((d) => !d), []);

  useEffect(() => {
    if (dark) document.documentElement.dataset.theme = 'dark';
    else delete document.documentElement.dataset.theme;
    try {
      localStorage.setItem('samskara-theme', dark ? 'dark' : 'light');
    } catch {
      /* ignore */
    }
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', dark ? '#141414' : '#ffffff');
    document
      .querySelector('meta[name="color-scheme"]')
      ?.setAttribute('content', dark ? 'only dark' : 'only light');
  }, [dark]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // ---- data (legacy load(): five required files, two optional) ----
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [ui, setUi] = useState<{ en: Ui; ml: Ui } | null>(null);
  const [guide, setGuide] = useState<GuideData>({ states: [], byState: {} });
  const [entries, setEntries] = useState<DirectoryEntry[]>([]);
  const [cats, setCats] = useState<Categories>({});
  const [events, setEvents] = useState<EventItem[]>([]);
  const [clubMedia, setClubMedia] = useState<Record<string, ClubMediaEntry>>({});

  useEffect(() => {
    let alive = true;
    const getJson = (u: string) =>
      fetch('./' + u).then((r) => {
        if (!r.ok) throw new Error(u);
        return r.json();
      });
    (async () => {
      try {
        const [en, ml, g, dir, ct] = await Promise.all([
          getJson('en.json'),
          getJson('ml.json'),
          getJson('guide.json'),
          getJson('directory.json'),
          getJson('categories.json'),
        ]);
        const ev = await fetch('./events.json')
          .then((r) => (r.ok ? r.json() : []))
          .catch(() => []);
        const cm = await fetch('./clubs-media.json')
          .then((r) => (r.ok ? r.json() : {}))
          .catch(() => ({}));
        if (!alive) return;
        setUi({ en, ml });
        setGuide(normalizeGuide(g));
        setEntries(dir);
        setCats(ct);
        setEvents(ev);
        setClubMedia(cm);
        setStatus('ready');
      } catch {
        if (alive) setStatus('error');
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const t = useMemo(() => (ui ? ui[lang] : null), [ui, lang]);

  // ---- routing ----
  const route = useHashRoute();
  const view: View = EXTRA[route.id] ? 'extra' : (route.id as View);

  // ---- join interests ----
  const [joinSel, setJoinSel] = useState<Set<string>>(() => new Set());
  const toggleInterest = useCallback((k: string) => {
    setJoinSel((s) => {
      const next = new Set(s);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  }, []);
  const clearJoinSel = useCallback(() => setJoinSel(new Set()), []);

  // route() side effects: on-join body class, interest preselect (#join?i=…),
  // scroll reset, silent menu close. Runs on mount too, like the legacy
  // route() call at the end of load().
  useEffect(() => {
    document.body.classList.toggle('on-join', route.id === 'join');
    if (route.id === 'join' && route.param && INTERESTS.includes(route.param)) {
      const pre = route.param;
      setJoinSel((s) => (s.has(pre) ? s : new Set(s).add(pre)));
    }
    window.scrollTo(0, 0);
    setMenuOpen(false);
  }, [route.id, route.param]);

  // ---- drawer menu ----
  const [menuOpen, setMenuOpen] = useState(false);
  const lastFocus = useRef<HTMLElement | null>(null);
  const menuOpenRef = useRef(false);
  useEffect(() => {
    menuOpenRef.current = menuOpen;
  }, [menuOpen]);
  const openMenu = useCallback(() => {
    lastFocus.current = document.activeElement as HTMLElement | null;
    setMenuOpen(true);
  }, []);
  const closeMenu = useCallback((silent = false) => {
    // Legacy closeMenu() early-returns while the drawer is already hidden.
    if (!menuOpenRef.current) return;
    menuOpenRef.current = false;
    if (!silent) lastFocus.current?.focus();
    setMenuOpen(false);
  }, []);

  // ---- lightbox ----
  const [lightbox, setLightbox] = useState<{ imgs: string[]; index: number } | null>(null);
  const openLightbox = useCallback((imgs: string[], index: number) => {
    setLightbox({ imgs, index });
  }, []);
  const closeLightbox = useCallback(() => setLightbox(null), []);

  const value = useMemo<AppState>(
    () => ({
      lang,
      setLang,
      L,
      t,
      ui,
      dark,
      toggleTheme,
      status,
      guide,
      entries,
      cats,
      events,
      clubMedia,
      route,
      view,
      menuOpen,
      openMenu,
      closeMenu,
      joinSel,
      toggleInterest,
      clearJoinSel,
      lightbox,
      openLightbox,
      closeLightbox,
    }),
    [
      lang, setLang, L, t, ui, dark, toggleTheme, status, guide, entries, cats,
      events, clubMedia, route, view, menuOpen, openMenu, closeMenu, joinSel,
      toggleInterest, clearJoinSel, lightbox, openLightbox, closeLightbox,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// re-export for components that only need the hash parser (e.g. tests)
export { parseHash };