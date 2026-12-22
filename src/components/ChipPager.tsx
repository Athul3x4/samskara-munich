// Floating ‹ › paging buttons for horizontally scrolling chip rows.
//
// The rows scroll natively on touch/trackpad; a desktop mouse wheel or an
// edge click target is not always obvious. These buttons sit over the row
// edges, appear only while the row can actually scroll that way, and nudge
// by most of a row width.

import { useEffect, useState, type ReactNode, type RefObject } from 'react';

interface Props {
  rowRef: RefObject<HTMLElement | null>;
  label: string;
  children: ReactNode;
}

export function ChipPager({ rowRef, label, children }: Props) {
  const [canL, setCanL] = useState(false);
  const [canR, setCanR] = useState(false);

  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    const update = () => {
      setCanL(el.scrollLeft > 4);
      setCanR(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', update);
      ro.disconnect();
    };
  }, [rowRef]);

  const nudge = (dir: number) => {
    const el = rowRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(180, el.clientWidth * 0.65), behavior: 'smooth' });
  };

  return (
    <div className={'pagerow' + (canL ? ' can-l' : '') + (canR ? ' can-r' : '')}>
      <button
        type="button"
        className="pager left"
        aria-label={`${label}: previous`}
        disabled={!canL}
        onClick={() => nudge(-1)}
      >
        ‹
      </button>
      {children}
      <button
        type="button"
        className="pager right"
        aria-label={`${label}: next`}
        disabled={!canR}
        onClick={() => nudge(1)}
      >
        ›
      </button>
    </div>
  );
}