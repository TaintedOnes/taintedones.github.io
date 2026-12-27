'use client';

import {useEffect} from 'react';

const ALLOWED = '(prefers-reduced-motion: no-preference) and (min-height: 560px)';
const UPRIGHT = '(max-aspect-ratio: 1/1)';

/**
 * Loads the animation layer after hydration, and only for visitors whose settings and screen suit it.
 * The boot script in layout.tsx sets the same `motion` class before first paint so nothing jumps.
 */
export function Motion() {
  useEffect(() => {
    const root = document.documentElement;
    const allowed = matchMedia(ALLOWED);
    const upright = matchMedia(UPRIGHT);
    let run = 0;
    let stop: (() => void) | undefined;

    function restart() {
      const id = ++run;
      stop?.();
      stop = undefined;
      root.classList.toggle('motion', allowed.matches);
      if (!allowed.matches) return;
      import('../motion/start').then(
        ({start}) => {
          if (id === run) stop = start();
        },
        () => root.classList.remove('motion'),
      );
    }
    restart();
    allowed.addEventListener('change', restart);
    upright.addEventListener('change', restart);
    return () => {
      run++;
      stop?.();
      allowed.removeEventListener('change', restart);
      upright.removeEventListener('change', restart);
    };
  }, []);
  return <canvas className="skyline" aria-hidden="true" />;
}
