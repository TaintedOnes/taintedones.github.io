'use client';

import {useEffect, useRef} from 'react';

export function Sky() {
  const sky = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layer = sky.current!;
    const hero = layer.parentElement!;
    const media = matchMedia('(prefers-reduced-motion: no-preference) and (pointer:fine) and (min-width:981px)');
    const glow = layer.querySelector('span')!;
    function illuminate(event: PointerEvent) {
      if (!media.matches) return;
      glow.style.transform = 'translate3d(' + event.pageX + 'px,' + event.pageY + 'px,0)';
      glow.style.opacity = '1';
    }
    const clear = () => {
      glow.style.opacity = '0';
    };
    hero.addEventListener('pointermove', illuminate);
    hero.addEventListener('pointerleave', clear);
    media.addEventListener('change', clear);
    return () => {
      hero.removeEventListener('pointermove', illuminate);
      hero.removeEventListener('pointerleave', clear);
      media.removeEventListener('change', clear);
    };
  }, []);
  return (
    <div className="sky" aria-hidden="true" ref={sky}>
      <i />
      <i />
      <i />
      <i />
      <span />
    </div>
  );
}
