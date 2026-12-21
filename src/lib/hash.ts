// Hash routing — keeps every legacy URL byte-identical (#home, #guide,
// #directory, #join, #events, #club-*, #about, #contact, #login, and the
// #join?i=<interest> preselect). Invalid ids fall back to 'home' without
// rewriting the URL, exactly like the legacy current().

import { useEffect, useState } from 'react';
import { VALID_IDS } from './constants';

export interface Route {
  id: string;
  /** value of ?i= in the hash query, used to preselect a join interest. */
  param: string | null;
}

export function parseHash(hash: string): Route {
  const raw = (hash.slice(1) || 'home').split('?')[0];
  const q = hash.split('?')[1];
  const id = VALID_IDS.includes(raw) ? raw : 'home';
  return { id, param: q ? new URLSearchParams(q).get('i') : null };
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}