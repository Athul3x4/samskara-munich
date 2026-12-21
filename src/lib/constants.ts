// Constants ported verbatim from the legacy index.html. Key order matters:
// EXTRA's insertion order drives the drawer groups and the "other clubs" grid.

export const TINTS = ['t-green', 't-gold', 't-red'] as const;

export const GUIDE_EMOJI = ['🗓️', '🛂', '🩺', '🚗', '🏠', '👨‍👩‍👧', '💶', '💬', 'ℹ️'];

export const CAT_EMOJI: Record<string, string> = {
  family: '🎈',
  health: '🩺',
  car: '🚗',
  home: '🏠',
  admin: '📄',
  insurance: '🛡️',
  legal: '⚖️',
  school: '🎓',
  services: '🛒',
};

export interface ExtraDef {
  ico: string;
  tint: string;
  club?: boolean;
}

/** Routes reachable from the drawer menu (and via hash URL). */
export const EXTRA: Record<string, ExtraDef> = {
  events: { ico: '📅', tint: 't-gold' },
  'club-book': { ico: '📚', tint: 't-green', club: true },
  'club-music': { ico: '🎵', tint: 't-red', club: true },
  'club-photo': { ico: '📷', tint: 't-gold', club: true },
  'club-chenda': { ico: '🥁', tint: 't-green', club: true },
  'club-movie': { ico: '🎬', tint: 't-red', club: true },
  'club-vlog': { ico: '🎥', tint: 't-gold', club: true },
  'club-discussion': { ico: '💬', tint: 't-green', club: true },
  about: { ico: '🤝', tint: 't-red' },
  contact: { ico: '✉️', tint: 't-gold' },
  login: { ico: '🔐', tint: 't-green' },
};

export const CLUBS = Object.keys(EXTRA).filter((k) => EXTRA[k].club);

/** Hash ids that are always valid (everything else falls back to 'home'). */
export const MAIN_IDS = ['home', 'guide', 'directory', 'join'];

export const VALID_IDS = [...MAIN_IDS, ...Object.keys(EXTRA)];

export const INTERESTS = [
  'club-book',
  'club-music',
  'club-photo',
  'club-chenda',
  'club-movie',
  'club-vlog',
  'club-discussion',
  'events',
  'people',
  'volunteer',
  'newcomer',
];

/** Country-code select: [value, label]; 'other' shows t.join.otherCc instead. */
export const CCS: Array<[string, string]> = [
  ['+49', '🇩🇪 +49'],
  ['+91', '🇮🇳 +91'],
  ['+43', '🇦🇹 +43'],
  ['+41', '🇨🇭 +41'],
  ['+44', '🇬🇧 +44'],
  ['+31', '🇳🇱 +31'],
  ['+33', '🇫🇷 +33'],
  ['+39', '🇮🇹 +39'],
  ['+34', '🇪🇸 +34'],
  ['+971', '🇦🇪 +971'],
  ['+1', '🇺🇸 +1'],
  ['other', '…'],
];

/** Shown in the home intro slot when the JSON data files cannot be loaded. */
export const LOAD_ERROR_MESSAGE =
  'Unable to load content. Please open the app over HTTPS or localhost.';