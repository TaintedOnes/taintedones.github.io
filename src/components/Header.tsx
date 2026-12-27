'use client';

import {ArrowUpRight, Menu, Moon, Sun, X} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {navigation} from '../data/profile';
import Commands from './Commands';

function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  const update = () => {
    root.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* This tab can still switch themes. */
    }
  };
  if (document.startViewTransition && matchMedia('(prefers-reduced-motion: no-preference)').matches)
    document.startViewTransition(update);
  else update();
}

export function Header() {
  const menu = useRef<HTMLDetailsElement>(null);
  const [active, setActive] = useState<string>('hero');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const sections = navigation.map(({id}) => document.getElementById(id)!).reverse();
    function sync() {
      const current = sections.find(section => section.getBoundingClientRect().top <= window.innerHeight * 0.34);
      const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      setActive(atEnd ? 'contact' : (current?.id ?? 'hero'));
      setScrolled(window.scrollY > 32);
    }
    function outside(event: Event) {
      if (menu.current && !menu.current.contains(event.target as Node)) menu.current.open = false;
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && menu.current?.open) {
        menu.current.open = false;
        menu.current.querySelector('summary')?.focus();
      }
    }
    sync();
    window.addEventListener('scroll', sync, {passive: true});
    window.addEventListener('resize', sync);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
    };
  }, []);

  const links = navigation.map(({id, label}) => (
    <a
      key={id}
      href={'#' + id}
      aria-current={active === id ? 'location' : undefined}
      onClick={() => {
        if (menu.current) menu.current.open = false;
      }}>
      {label}
    </a>
  ));
  return (
    <header className={'topbar' + (scrolled ? ' scrolled' : '')}>
      <div className="wrap bar">
        <a href="#hero" className="brand" aria-label="Wilson home">
          <svg viewBox="0 0 40 32" width="40" height="32" aria-hidden="true">
            <path fill="currentColor" d="M0 2h7v18h4V9h4V5h5v4h4v11h4V2h7v21h-4v6H21v-5h-2v-6h-3v6h-2v5H4v-6H0z" />
            <path fill="var(--accent)" d="M35 24h5v5h-5z" />
          </svg>
        </a>
        <nav className="desk-nav" aria-label="Primary">
          {links.slice(0, -1)}
        </nav>
        <div className="utilities">
          <Commands />
          <button
            type="button"
            className="theme icon-btn enhanced"
            aria-label="Switch color theme"
            title="Switch color theme"
            onClick={toggleTheme}>
            <Sun size={21} />
            <Moon size={21} />
          </button>
          <a className="talk" href="#contact" aria-current={active === 'contact' ? 'location' : undefined}>
            Let’s talk <ArrowUpRight size={17} />
          </a>
          <details className="mobile-menu" ref={menu}>
            <summary className="icon-btn" aria-label="Navigation menu">
              <Menu />
              <X />
            </summary>
            <nav aria-label="Mobile">{links}</nav>
          </details>
        </div>
      </div>
      <div className="progress" aria-hidden="true" />
    </header>
  );
}
