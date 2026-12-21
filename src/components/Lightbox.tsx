// Photo lightbox (legacy openLightbox/closeLightbox + the global keydown
// handler). Rendered only while open, like the legacy hidden toggle; the
// dialog freezes the page behind it and supports Escape / arrow keys.

import { useEffect } from 'react';
import { useApp } from '../state/app';
import { Carousel, stepTrack } from './Carousel';
import { Icon } from './Icon';

export function Lightbox() {
  const { lightbox, closeLightbox, t } = useApp();

  useEffect(() => {
    if (!lightbox) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        stepTrack(document.querySelector('#lightbox .track'), e.key === 'ArrowRight' ? 1 : -1);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [lightbox, closeLightbox]);

  return (
    <div id="lightbox" className="lightbox" role="dialog" aria-modal="true" hidden={!lightbox}>
      {lightbox && (
        <>
          <button type="button" className="lbclose" aria-label={t?.closePhoto ?? ''} onClick={closeLightbox}>
            <Icon name="x" />
          </button>
          <Carousel imgs={lightbox.imgs} alt={t?.photos ?? ''} initialIndex={lightbox.index} inLightbox />
        </>
      )}
    </div>
  );
}