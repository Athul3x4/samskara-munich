// Shared data shapes. These mirror the JSON files in public/ exactly —
// the validator script (scripts/validate-content.mjs) enforces it.

export type Lang = 'en' | 'ml';

/** Bilingual value as stored in events.json / guide.json / categories.json. */
export interface Bilingual {
  en: string;
  ml: string;
}

/** guide.json entry: [titleEn, titleMl, points] where points are [en, ml]. */
export type GuideSection = [string, string, Array<[string, string]>];

/** A German state (Bundesland) the guide content is scoped to. */
export interface GuideState {
  id: string;
  en: string;
  ml: string;
  /** True while the state has no guide content yet. */
  soon?: boolean;
  /** State-specific lead paragraph; absent states show none. */
  intro?: { en: string; ml: string };
}

/** guide.json: the state list plus per-state section arrays. */
export interface GuideData {
  states: GuideState[];
  byState: Record<string, GuideSection[]>;
}

export interface DirectoryEntry {
  cat: string;
  name: string;
  en: string;
  ml: string;
  url?: string;
  /** Hardening: explicit archive marker (the legacy app guessed from text). */
  archived?: boolean;
}

export interface EventItem {
  id: string;
  start: string;
  end?: string;
  time?: string;
  place?: Bilingual;
  title: Bilingual;
  text: Bilingual;
  url?: string;
  club?: string;
  img?: string;
}

export interface ClubMediaEntry {
  url?: string;
  phone?: string;
  images?: string[];
}

/** categories.json values carry four strings: [enLabel, mlLabel, enDesc, mlDesc]. */
export type Categories = Record<string, [string, string, string, string]>;

/** pages.* entries: [title, text, extra?]. */
export type PageEntry = [string, string] | [string, string, string];

export interface ClubInfo {
  title: string;
  paras: string[];
  sections?: Array<[string, string]>;
  closing?: string;
}

export interface CalStrings {
  list: string;
  calendar: string;
  allMonths: string;
  year: string;
  month: string;
  noEvents: string;
  dayEvents: string;
  register: string;
  regTitle: string;
  regName: string;
  regEmail: string;
  regParty: string;
  regSend: string;
  regCancel: string;
  regDoneDb: string;
  regDoneMail: string;
  regErrSend: string;
}

export interface Ui {
  tabs: string[];
  tabsShort: string[];
  cal: CalStrings;
  home: string;
  homeLead: string;
  homeBody: string;
  munich: string;
  visit: string;
  search: string;
  categories: string;
  all: string;
  warning: string;
  website: string;
  count: string;
  language: string;
  alert: string;
  test: string;
  credit: string;
  homeTitle: string;
  homeIntro: string;
  guideTileText: string;
  dirTileText: string;
  emergency: string;
  emergency112: string;
  emergency116: string;
  soonTitle: string;
  soonText: string;
  jump: string;
  note: string;
  showArchived: string;
  archived: string;
  noResults: string;
  call: string;
  map: string;
  web: string;
  expandAll: string;
  collapseAll: string;
  moveUp: string;
  moveDown: string;
  resetOrder: string;
  states: string;
  stateSoon: string;
  statesSoon: string;
  darkMode: string;
  lightMode: string;
  alertsTitle: string;
  alertsText: string;
  tagline: string;
  menu: string;
  close: string;
  clubs: string;
  comingSoon: string;
  login: string;
  themeDark: string;
  themeLight: string;
  explore: string;
  more: string;
  pages: Record<string, PageEntry>;
  clubSoon: string;
  otherClubs: string;
  clubInfo?: Record<string, ClubInfo>;
  upcoming: string;
  pastEvents: string;
  details: string;
  moreOnSite: string;
  contactUs: string;
  enquiries: string;
  whatWeDo: string;
  pastSession: string;
  contact: {
    title: string;
    intro: string;
    phone: string;
    email: string;
    whatsapp: string;
    join: string;
    clubsLine: string;
    impressum: string;
  };
  photos: string;
  closePhoto: string;
  join: {
    cta: string;
    heroCta: string;
    clubCta: string;
    title: string;
    intro: string;
    first: string;
    last: string;
    email: string;
    wa: string;
    waHint: string;
    otherCc: string;
    interests: string;
    interestsHint: string;
    areas: Record<string, string>;
    msg: string;
    consent: string;
    submit: string;
    sending: string;
    noteDb: string;
    noteMail: string;
    doneTitle: string;
    doneDb: string;
    doneMail: string;
    errName: string;
    errEmail: string;
    errWa: string;
    errInterests: string;
    errConsent: string;
    errSend: string;
  };
}

export interface JoinData {
  firstName: string;
  lastName: string;
  email: string;
  whatsapp: string;
  interests: string[];
  message: string;
  language: string;
  source: string;
}

export type LoadStatus = 'loading' | 'ready' | 'error';