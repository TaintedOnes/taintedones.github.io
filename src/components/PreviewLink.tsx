'use client';

import dynamic from 'next/dynamic';
import {Maximize2} from 'lucide-react';
import {useState, type ReactNode} from 'react';
import type {Preview} from '../data/projects';

const Viewer = dynamic(() => import('./Viewer'), {ssr: false});

type Props = {previews: Preview[]; children: ReactNode; name: string; start?: number};

export function PreviewLink({previews, children, name, start = 0}: Props) {
  const [open, setOpen] = useState(false);
  const label =
    previews.length > 1
      ? `View photo ${start + 1} of ${previews.length}: ${previews[start].alt}`
      : `View ${name} preview`;
  return (
    <>
      <a
        className="preview"
        href={previews[start].src.src}
        aria-label={label}
        onClick={event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          setOpen(true);
        }}>
        {children}
        <span className="zoom" aria-hidden="true">
          <Maximize2 size={17} />
        </span>
      </a>
      {open && <Viewer title={name} previews={previews} start={start} onClose={() => setOpen(false)} />}
    </>
  );
}
