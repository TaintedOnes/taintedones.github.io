import {ChevronLeft, ChevronRight, X} from 'lucide-react';
import Image from 'next/image';
import {useEffect, useRef, useState} from 'react';
import type {Preview} from '../data/projects';

type Props = {previews: Preview[]; title: string; start: number; onClose: () => void};

export default function Viewer({previews, title, start, onClose}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(start);
  const count = previews.length;
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  function step(by: number) {
    setIndex(old => (old + by + count) % count);
  }
  return (
    <dialog
      ref={ref}
      className="viewer"
      onClose={onClose}
      aria-label={title}
      onClick={event => {
        if (event.currentTarget === event.target) ref.current?.close();
      }}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft') step(-1);
        if (event.key === 'ArrowRight') step(1);
      }}>
      <div>
        <div className="viewer-bar">
          <strong>{title}</strong>
          <button type="button" className="icon-btn" onClick={() => ref.current?.close()} aria-label="Close preview">
            <X />
          </button>
        </div>
        <Image unoptimized key={index} src={previews[index].src} alt={previews[index].alt} />
        {count > 1 && (
          <div className="viewer-bar">
            <button type="button" className="icon-btn" onClick={() => step(-1)} aria-label="Previous photo">
              <ChevronLeft />
            </button>
            <span aria-live="polite">
              {index + 1} / {count}
            </span>
            <button type="button" className="icon-btn" onClick={() => step(1)} aria-label="Next photo">
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
