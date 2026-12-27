'use client';

import {useEffect, useState, type ReactNode} from 'react';

export function Filters({children, categories}: {children: ReactNode; categories: string[]}) {
  const [selected, select] = useState('All');

  useEffect(() => {
    // Keep deep links into filtered projects reachable from the skills section.
    function sync() {
      const target = document.getElementById(location.hash.slice(1));
      if (target?.matches('.project')) {
        select('All');
        requestAnimationFrame(() => target.scrollIntoView());
      }
    }
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  return (
    <>
      <div className="filters enhanced" role="group" aria-label="Filter projects">
        {['All', ...categories].map(value => (
          <button key={value} type="button" aria-pressed={selected === value} onClick={() => select(value)}>
            {value}
          </button>
        ))}
      </div>
      <div className="work-grid" data-filter={selected}>
        {children}
      </div>
    </>
  );
}
