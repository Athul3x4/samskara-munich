// Installed-app detection. True when the PWA was launched from the home
// screen (display-mode: standalone, or iOS Safari's navigator.standalone).
// For previewing in a normal browser, add ?app=1 to the URL; it sticks for
// the tab session. ?app=0 switches the preview off again.

const KEY = 'samskara-app-preview';

export function isInstalledApp(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const q = new URLSearchParams(window.location.search).get('app');
    if (q === '1') sessionStorage.setItem(KEY, '1');
    if (q === '0') sessionStorage.removeItem(KEY);
    if (sessionStorage.getItem(KEY) === '1') return true;
  } catch {
    /* storage blocked: fall through to the real check */
  }
  const standalone =
    typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches;
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return standalone || iosStandalone;
}

/** Evaluated once at start-up; an installed app never changes mode mid-session. */
export const INSTALLED = isInstalledApp();
