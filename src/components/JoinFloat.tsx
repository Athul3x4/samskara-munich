// Floating, draggable "Join us" button — a faithful port of the legacy IIFE
// (index.html lines 920-962): pointer-drag with a 6 px move threshold, snap
// to the nearest side, position remembered as a fraction of the screen
// (localStorage "samskara-join-pos"), clamped between the sticky header and
// the bottom bar, re-placed on resize and on every route change (the legacy
// route() called window._joinFloatRestore through requestAnimationFrame).

import { useEffect, useRef } from 'react';
import { useApp } from '../state/app';
import { Icon } from './Icon';
import { INSTALLED } from '../lib/installed';

const KEY = 'samskara-join-pos';
const M = 12;

export function JoinFloat() {
  const { t, route } = useApp();
  const ref = useRef<HTMLAnchorElement>(null);
  const drag = useRef<{ dx: number; dy: number; sx: number; sy: number } | null>(null);
  const moved = useRef(false);
  const restoreRef = useRef<() => void>(() => {});

  useEffect(() => {
    const b = ref.current;
    if (!b) return;

    const bounds = () => {
      const top = (document.querySelector('.top')?.getBoundingClientRect().bottom || 60) + M;
      const bar = document.querySelector('.bottom');
      const barH =
        bar && getComputedStyle(bar).display !== 'none' ? bar.getBoundingClientRect().height : 0;
      return {
        minX: M,
        maxX: innerWidth - b.offsetWidth - M,
        minY: top,
        maxY: innerHeight - barH - b.offsetHeight - M,
      };
    };
    const clamp = (v: number, a: number, z: number) => Math.min(Math.max(v, a), Math.max(a, z));
    const place = (x: number, y: number, anim: boolean) => {
      const r = bounds();
      x = clamp(x, r.minX, r.maxX);
      y = clamp(y, r.minY, r.maxY);
      b.style.transition = anim ? 'left .25s ease,top .25s ease' : 'none';
      b.style.left = x + 'px';
      b.style.top = y + 'px';
      return { x, y };
    };
    const snap = () => {
      const r = bounds();
      const x = b.offsetLeft + b.offsetWidth / 2 < innerWidth / 2 ? r.minX : r.maxX;
      const p = place(x, b.offsetTop, true);
      try {
        localStorage.setItem(
          KEY,
          JSON.stringify({ side: x === r.minX ? 'l' : 'r', fy: (p.y - r.minY) / Math.max(1, r.maxY - r.minY) }),
        );
      } catch {
        /* private mode */
      }
    };
    const restore = () => {
      const r = bounds();
      let st: { side: string; fy: number } | null = null;
      try {
        st = JSON.parse(localStorage.getItem(KEY) || 'null');
      } catch {
        st = null;
      }
      if (!st) st = { side: 'r', fy: 1 };
      place(st.side === 'l' ? r.minX : r.maxX, r.minY + st.fy * (r.maxY - r.minY), false);
    };
    restoreRef.current = restore;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      drag.current = { dx: e.clientX - b.offsetLeft, dy: e.clientY - b.offsetTop, sx: e.clientX, sy: e.clientY };
      moved.current = false;
      b.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      if (!moved.current && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return;
      moved.current = true;
      b.classList.add('dragging');
      place(e.clientX - d.dx, e.clientY - d.dy, false);
    };
    const end = () => {
      if (!drag.current) return;
      drag.current = null;
      b.classList.remove('dragging');
      if (moved.current) snap();
    };
    const onClick = (e: MouseEvent) => {
      // A drag that ended on the button must not navigate.
      if (moved.current) {
        e.preventDefault();
        moved.current = false;
      }
    };
    const onDragStart = (e: Event) => e.preventDefault();
    const onResize = () => restore();

    b.addEventListener('pointerdown', onPointerDown);
    b.addEventListener('pointermove', onPointerMove);
    b.addEventListener('pointerup', end);
    b.addEventListener('pointercancel', end);
    b.addEventListener('click', onClick);
    b.addEventListener('dragstart', onDragStart);
    window.addEventListener('resize', onResize);
    requestAnimationFrame(restore);

    return () => {
      b.removeEventListener('pointerdown', onPointerDown);
      b.removeEventListener('pointermove', onPointerMove);
      b.removeEventListener('pointerup', end);
      b.removeEventListener('pointercancel', end);
      b.removeEventListener('click', onClick);
      b.removeEventListener('dragstart', onDragStart);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // route() re-places the button on every navigation…
  useEffect(() => {
    requestAnimationFrame(() => restoreRef.current());
  }, [route.id, route.param]);

  // …and once more when the strings land (the button grows with its label).
  useEffect(() => {
    if (t) requestAnimationFrame(() => restoreRef.current());
  }, [t]);

  return (
    <a
      href="#join"
      id="joinFloat"
      className="joinfloat"
      ref={ref}
      // The installed app's Home already has one Join button; don't double it.
      style={INSTALLED && route.id === 'home' ? { display: 'none' } : undefined}
    >
      <Icon name="join" />
      <span>{t ? t.join.cta : ''}</span>
    </a>
  );
}