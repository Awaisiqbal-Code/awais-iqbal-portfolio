import { useEffect, useRef } from 'react';
import type React from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Header, Footer } from './components/Chrome';
import { metaFor, SITE } from './meta';
import Home from './pages/Home';
import Work from './pages/Work';
import CaseFile from './pages/CaseFile';
import Pitch from './pages/Pitch';
import Pitches from './pages/Pitches';
import Lab from './pages/Lab';
import MatchMakerLab from './pages/MatchMakerLab';
import ChatAuditLab from './pages/ChatAuditLab';
import About from './pages/About';
import Recruiter from './pages/Recruiter';
import Ask from './pages/Ask';
import Contact from './pages/Contact';
import Privacy from './pages/Privacy';
import NotFound from './pages/NotFound';

function RouteFade({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  return <div key={pathname} className="route-fade">{children}</div>;
}

function RouteEffects() {
  const { pathname, hash } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    const m = metaFor(pathname);
    document.title = m.title.includes(SITE) ? m.title : `${m.title} · ${SITE}`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', m.description);
  }, [pathname]);
  useEffect(() => {
    if (hash) {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
      return;
    }
    if (first.current) { first.current = false; return; }
    window.scrollTo(0, 0);
    // move focus to main for screen-reader users on route change
    const main = document.getElementById('main');
    main?.focus({ preventScroll: true });
  }, [pathname, hash]);
  // scroll reveal: only enabled when JS runs and motion is allowed, so content is never hidden otherwise
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('motion');
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))),
      { rootMargin: '0px 0px -8% 0px' },
    );
    const t = setTimeout(() => document.querySelectorAll('[data-reveal]:not(.in)').forEach((el) => io.observe(el)), 30);
    return () => { clearTimeout(t); io.disconnect(); };
  }, [pathname]);
  return null;
}

/** Cursor light and magnetic primary buttons. Pointer-only, rAF-throttled, off for reduced motion. */
function Ambient() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches) return;
    const root = document.documentElement;
    let raf = 0;
    let mx = 0, my = 0;
    let mag: HTMLElement | null = null;
    const onMove = (e: PointerEvent) => {
      mx = e.clientX; my = e.clientY;
      const t = (e.target as HTMLElement).closest?.('.btn-primary') as HTMLElement | null;
      if (mag && mag !== t) mag.style.translate = '';
      mag = t;
      if (!raf) raf = requestAnimationFrame(() => {
        raf = 0;
        root.style.setProperty('--mx', `${mx}px`);
        root.style.setProperty('--my', `${my}px`);
        if (mag) {
          const r = mag.getBoundingClientRect();
          const dx = (mx - (r.left + r.width / 2)) / r.width;
          const dy = (my - (r.top + r.height / 2)) / r.height;
          mag.style.translate = `${dx * 8}px ${dy * 6}px`;
        }
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    root.classList.add('has-cursor');
    return () => { window.removeEventListener('pointermove', onMove); cancelAnimationFrame(raf); root.classList.remove('has-cursor'); };
  }, []);
  return null;
}

export default function App() {
  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
      <Header />
      <RouteEffects />
      <Ambient />
      <main id="main" tabIndex={-1} style={{ outline: 'none' }}>
        <RouteFade>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/work" element={<Work />} />
          <Route path="/work/:slug" element={<CaseFile />} />
          <Route path="/work/:slug/pitch" element={<Pitch />} />
          <Route path="/pitches" element={<Pitches />} />
          <Route path="/lab" element={<Lab />} />
          <Route path="/lab/match-maker" element={<MatchMakerLab />} />
          <Route path="/lab/chat-audit" element={<ChatAuditLab />} />
          <Route path="/about" element={<About />} />
          <Route path="/recruiter" element={<Recruiter />} />
          <Route path="/ask" element={<Ask />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </RouteFade>
      </main>
      <Footer />
    </>
  );
}
