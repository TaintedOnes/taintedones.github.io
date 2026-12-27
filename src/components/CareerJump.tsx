'use client';

import {ArrowDownRight} from 'lucide-react';

export function CareerJump({label, count, first}: {label: string; count: number; first: string}) {
  return (
    <a
      className="career-jump"
      href={'#' + first}
      onClick={() => {
        const job = document.getElementById(first);
        if (job instanceof HTMLDetailsElement) job.open = true;
      }}>
      <strong>{count}</strong>
      {label} <ArrowDownRight size={16} />
    </a>
  );
}
