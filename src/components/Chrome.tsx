import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { PROFILE } from '../content/profile';
import { ExternalLink, Icon } from './ui';

const MAIN = [
  { to: '/work', label: 'Work' },
  { to: '/pitches', label: 'Pitches' },
  { to: '/lab', label: 'Lab' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];
const UTIL = [
  { to: '/recruiter', label: 'Recruiter' },
  { to: '/ask', label: 'Ask' },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btn.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!nav.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    nav.current?.querySelector('a')?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  return (
    <header className="site-header">
      <div className="wrap">
        <Link to="/" className="brand" aria-label={`${PROFILE.name}, home`}>
          <b>{PROFILE.name}</b>
          <span>{PROFILE.title}</span>
        </Link>
        <button ref={btn} className="menu-btn" type="button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((o) => !o)}>
          <Icon name={open ? 'x' : 'menu'} />
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
        </button>
        <nav id="site-nav" ref={nav} className={`nav ${open ? 'open' : ''}`} aria-label="Main">
          {MAIN.map((l) => (
            <NavLink key={l.to} to={l.to}>
              {l.label}
            </NavLink>
          ))}
          {UTIL.map((l, i) => (
            <NavLink key={l.to} to={l.to} className={i === 0 ? 'util' : undefined}>
              {l.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <nav aria-label="Footer">
          <Link to="/work">Work</Link>
          <Link to="/pitches">Pitches</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
          <ExternalLink href={PROFILE.github}>GitHub</ExternalLink>
          <ExternalLink href={PROFILE.linkedin}>LinkedIn</ExternalLink>
          <Link to="/privacy">Privacy</Link>
        </nav>
        <p>© 2026 {PROFILE.name}</p>
      </div>
    </footer>
  );
}
