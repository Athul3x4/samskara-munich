// Horizontal photo carousel (legacy carousel()/trackStep()/trackIndex()).
// Same DOM: .carousel > .track > button.slide* (+ .nav prev/next and .count
// when there is more than one picture). Clicking a slide opens the lightbox,
// unless the carousel already lives inside the lightbox.

import { useEffect, useRef, useState } from 'react';
import { useApp } from '../state/app';
import { Icon } from './Icon';

export function stepTrack(track: HTMLElement | null, dir: number) {
  if (!track) return;
  const sl = track.querySelector<HTMLElement>('.slide');
  if (sl) track.scrollBy({ left: dir * (sl.offsetWidth + 10), behavior: 'smooth' });
}

interface CarouselProps {
  imgs: string[];
  alt: string;
  /** openLightbox(): jump straight to this slide (lightbox only). */
  initialIndex?: number;
  inLightbox?: boolean;
}

export function Carousel({ imgs, alt, initialIndex, inLightbox = false }: CarouselProps) {
  const { openLightbox } = useApp();
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (initialIndex === undefined) return;
    const tr = trackRef.current;
    if (!tr) return;
    const raf = requestAnimationFrame(() => {
      tr.scrollLeft = initialIndex * (tr.clientWidth + 10);
      tr.focus();
    });
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Legacy: a capture-phase scroll listener kept ".count" in sync.
  const onScroll = () => {
    const tr = trackRef.current;
    if (!tr) return;
    const sl = tr.querySelector<HTMLElement>('.slide');
    setIndex(sl ? Math.round(tr.scrollLeft / (sl.offsetWidth + 10)) : 0);
  };

  return (
    <div className="carousel" data-imgs={JSON.stringify(imgs)}>
      <div className="track" tabIndex={0} aria-label={alt} ref={trackRef} onScroll={onScroll}>
        {imgs.map((u, i) => (
          <button
            type="button"
            className="slide"
            data-i={i}
            key={i}
            onClick={inLightbox ? undefined : () => openLightbox(imgs, i)}
          >
            <img src={u} alt={`${alt} ${i + 1}`} loading="lazy" decoding="async" />
          </button>
        ))}
      </div>
      {imgs.length > 1 && (
        <>
          <button
            type="button"
            className="nav prev"
            aria-label="Previous"
            onClick={() => stepTrack(trackRef.current, -1)}
          >
            <Icon name="chev" />
          </button>
          <button
            type="button"
            className="nav next"
            aria-label="Next"
            onClick={() => stepTrack(trackRef.current, 1)}
          >
            <Icon name="chev" />
          </button>
          <div className="count">
            {index + 1} / {imgs.length}
          </div>
        </>
      )}
    </div>
  );
}