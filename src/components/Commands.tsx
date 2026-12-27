'use client';

import {
  Command,
  CornerDownLeft,
  Download,
  ExternalLink,
  Hash,
  Mail,
  Printer,
  Search,
  type LucideIcon,
} from 'lucide-react';
import {useEffect, useId, useRef, useState, type KeyboardEvent} from 'react';

import {navigation, profile} from '../data/profile';
import styles from './Commands.module.css';

type Action = {label: string; icon: LucideIcon; href?: string; download?: boolean};

const actions: Action[] = [
  ...navigation.map(({id, label}) => ({label, icon: Hash, href: `#${id}`})),
  {label: 'Download resume', icon: Download, href: profile.resume, download: true},
  {label: 'Send email', icon: Mail, href: `mailto:${profile.email}`},
  {label: 'GitHub', icon: ExternalLink, href: profile.github},
  {label: 'LinkedIn', icon: ExternalLink, href: profile.linkedin},
  {label: 'Print resume', icon: Printer},
];

export default function Commands() {
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const listId = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const results = actions.filter(({label}) => label.toLowerCase().includes(query.trim().toLowerCase()));

  // Cleared on opening: the close event arrives late enough to wipe what was typed into a reopened palette.
  function open() {
    setQuery('');
    setActive(0);
    list.current?.scrollTo(0, 0);
    dialog.current?.showModal();
  }

  useEffect(() => {
    function shortcut(event: globalThis.KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k' || event.altKey || event.shiftKey)
        return;
      event.preventDefault();
      if (event.repeat) return;
      if (dialog.current?.open) dialog.current.close();
      else if (!document.querySelector('dialog[open]')) open();
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, []);

  function navigate(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || !results.length) return;
    const items = list.current?.children;
    if (event.key === 'Enter') {
      event.preventDefault();
      (items?.[active] as HTMLElement | undefined)?.click();
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      const next = (active + (event.key === 'ArrowUp' ? -1 : 1) + results.length) % results.length;
      setActive(next);
      items?.[next].scrollIntoView({block: 'nearest'});
    }
  }

  function select(href?: string) {
    dialog.current?.close();
    if (!href) window.print();
    else if (href.startsWith('#')) {
      const target = document.getElementById(href.slice(1));
      if (target) {
        target.tabIndex = -1;
        target.focus({preventScroll: true});
      }
    }
  }

  return (
    <>
      <button
        type="button"
        className={`enhanced ${styles.trigger}`}
        aria-label="Open command palette"
        aria-keyshortcuts="Control+k Meta+k"
        aria-haspopup="dialog"
        title="Command palette (Ctrl or ⌘ + K)"
        onClick={open}>
        <Command aria-hidden size={14} /> K
      </button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label="Command palette"
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}>
        <div className={styles.search}>
          <Search size={19} aria-hidden />
          <input
            role="combobox"
            aria-label="Search commands"
            aria-controls={listId}
            aria-expanded="true"
            aria-autocomplete="list"
            aria-activedescendant={results.length ? `${listId}-${active}` : undefined}
            placeholder="Find a section or action…"
            autoComplete="off"
            value={query}
            onChange={event => {
              setQuery(event.target.value);
              setActive(0);
              list.current?.scrollTo(0, 0);
            }}
            onKeyDown={navigate}
          />
          <button type="button" aria-label="Esc — Close command palette" onClick={() => dialog.current?.close()}>
            Esc
          </button>
        </div>
        <div className={styles.list} ref={list} role="listbox" aria-label="Commands" id={listId}>
          {results.map(({label, icon: Icon, href, download}, index) => {
            const option = {
              id: `${listId}-${index}`,
              role: 'option',
              tabIndex: -1,
              'aria-selected': active === index,
              onPointerMove: () => setActive(index),
              onClick: () => select(href),
            };
            const content = (
              <>
                <Icon size={17} aria-hidden />
                {label}
                {active === index && <CornerDownLeft size={16} aria-hidden />}
              </>
            );
            return href ? (
              <a key={label} {...option} href={href} download={download}>
                {content}
              </a>
            ) : (
              <button type="button" key={label} {...option}>
                {content}
              </button>
            );
          })}
        </div>
        {!results.length && <p role="status">No matching commands</p>}
      </dialog>
    </>
  );
}
