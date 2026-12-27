'use client';

import {Pause, Play} from 'lucide-react';
import {useState} from 'react';

/** Holds the traffic, stars and window lights still. Scroll-driven movement stays under the visitor’s control. */
export function PauseScene() {
  const [paused, setPaused] = useState(false);
  return (
    <button
      type="button"
      className="icon-btn pause"
      aria-label={paused ? 'Play city animation' : 'Pause city animation'}
      title={paused ? 'Play city animation' : 'Pause city animation'}
      onClick={() => {
        document.documentElement.toggleAttribute('data-paused', !paused);
        setPaused(!paused);
      }}>
      {paused ? <Play size={18} /> : <Pause size={18} />}
    </button>
  );
}
