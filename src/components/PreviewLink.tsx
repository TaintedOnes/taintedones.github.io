'use client';

import dynamic from 'next/dynamic';
import {Maximize2} from 'lucide-react';
import {useState, type ReactNode} from 'react';
import type {Preview} from '../data/projects';

const Viewer = dynamic(() => import('./Viewer'), {ssr: false});

export function PreviewLink({previews, children, name}: {previews: Preview[]; children: ReactNode; name: string}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <a
        className="preview"
        href={previews[0].src.src}
        aria-label={
          previews.length > 1 ? 'View ' + previews.length + ' photos of ' + name : 'View ' + name + ' preview'
        }
        onClick={event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          setOpen(true);
        }}>
        {children}
        <span className="zoom">
          <Maximize2 size={16} />
          {previews.length > 1 && previews.length + ' photos'}
        </span>
      </a>
      {open && <Viewer title={name} previews={previews} onClose={() => setOpen(false)} />}
    </>
  );
}
