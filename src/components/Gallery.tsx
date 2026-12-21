// Photo gallery (legacy .homegal): a strip of <span> layers that cross-fade
// every 5 s. Ported from fillGal()/galLoad()/the single global setInterval —
// one timer per gallery with the same visibility checks.
//
// Hardening: no auto-rotation when the user prefers reduced motion (the
// legacy app ignored this; captures freeze timers anyway, so parity is kept).

import { useEffect, useRef, useState } from 'react';

interface GalleryProps {
  list: string[];
  /** legacy fillGal(_, _, random): random start index (home gallery only). */
  random?: boolean;
  className?: string;
  id?: string;
}

export function Gallery({ list, random = false, className = 'homegal', id }: GalleryProps) {
  const ref = useRef<HTMLDivElement>(null);
  const key = list.join('|');
  const lastKey = useRef<string | null>(null);
  const [idx, setIdx] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // fillGal(): re-initialise only when the picture list changes (dedupe by
  // key); the current position survives otherwise, exactly like the legacy
  // dataset.key check.
  useEffect(() => {
    if (!list.length) {
      lastKey.current = null;
      return;
    }
    if (lastKey.current === key) return;
    lastKey.current = key;
    setIdx(random ? Math.floor(Math.random() * list.length) : 0);
  }, [key, random]);

  // Legacy: one 5 s timer advanced whichever galleries were on screen.
  useEffect(() => {
    if (reducedMotion || list.length < 2) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      const el = ref.current;
      if (!el || el.hidden || !el.offsetParent) return;
      setIdx((i) => (i + 1) % list.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, [reducedMotion, list.length]);

  const next = list.length ? (idx + 1) % list.length : -1;
  return (
    <div ref={ref} id={id} className={className} aria-hidden="true" hidden={list.length === 0}>
      {list.map((u, i) => (
        <span
          key={i}
          className={i === idx ? 'on' : undefined}
          data-src={u}
          style={i === idx || i === next ? { backgroundImage: `url('${u}')` } : undefined}
        />
      ))}
    </div>
  );
}