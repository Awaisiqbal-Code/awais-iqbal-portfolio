import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { LAYERS, type LayerId } from '../../content/layers';
import { metric } from '../../content/evidence';
import { Icon } from '../ui';
import type { AtlasScene } from './scene';

type Mode = 'loading' | '3d' | 'static';

/** Static positions (percent of the stage) used by the no-WebGL fallback drawing. */
const STATIC_POS: Record<LayerId, [number, number]> = { data: [1, 24], intelligence: [1, 44], workflows: [1, 63], products: [1, 82] };

export function Atlas({ selected, onSelect, forceStatic }: { selected: LayerId | null; onSelect: (id: LayerId | null) => void; forceStatic?: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const labels = useRef<Partial<Record<LayerId, HTMLButtonElement>>>({});
  const tipNode = useRef<HTMLSpanElement>(null);
  const tipLine = useRef<HTMLSpanElement>(null);
  const tipBox = useRef<HTMLAnchorElement>(null);
  const sceneRef = useRef<AtlasScene | null>(null);
  const [mode, setMode] = useState<Mode>('loading');
  const [optIn, setOptIn] = useState(false);
  const pp = metric('pp-applications');

  useEffect(() => {
    if (forceStatic) {
      setMode('static');
      return;
    }
    let cancelled = false;
    const el = stage.current!;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    const lowPower = !!nav.connection?.saveData || (nav.deviceMemory ?? 8) <= 2;
    const small = window.matchMedia('(max-width: 900px), (pointer: coarse)').matches;
    // Phones and low-power devices start with the light drawing; 3D loads only on request.
    if ((small || lowPower) && !optIn) {
      setMode('static');
      return;
    }
    // Load the 3D module only after the text has painted.
    const start = () =>
      import('./scene').then(({ createAtlas, webglAvailable }) => {
        if (cancelled) return;
        if (!webglAvailable()) {
          setMode('static');
          return;
        }
        try {
          sceneRef.current = createAtlas(
            el,
            { labels: labels.current, tip: tipNode.current && tipLine.current && tipBox.current ? { node: tipNode.current, line: tipLine.current, box: tipBox.current } : undefined },
            { onSelect, reducedMotion: mq.matches, lowPower: lowPower || small, onContextLost: () => setMode('static') },
          );
          setMode('3d');
        } catch {
          setMode('static');
        }
      });
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: object) => number }).requestIdleCallback;
    const h = idle ? idle(start, { timeout: 1200 }) : window.setTimeout(start, 200);
    const io = new IntersectionObserver(([e]) => sceneRef.current?.setVisible(e.isIntersecting));
    io.observe(el);
    const onVis = () => sceneRef.current?.setVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelled = true;
      if (!idle) clearTimeout(h);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forceStatic, optIn]);

  useEffect(() => {
    sceneRef.current?.select(selected);
  }, [selected, mode]);

  useEffect(() => {
    if (mode === 'static') {
      sceneRef.current?.dispose();
      sceneRef.current = null;
      for (const l of LAYERS) {
        const b = labels.current[l.id];
        if (b) {
          b.style.left = `${STATIC_POS[l.id][0]}%`;
          b.style.top = `${STATIC_POS[l.id][1]}%`;
        }
      }
    }
  }, [mode]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && selected) {
      e.preventDefault();
      onSelect(null);
    }
    if (mode !== '3d') return;
    if (e.key === 'ArrowLeft' && e.altKey) sceneRef.current?.rotate(-10);
    if (e.key === 'ArrowRight' && e.altKey) sceneRef.current?.rotate(10);
  };

  return (
    <div ref={stage} className={`atlas ${selected ? 'has-sel' : ''} ${mode !== '3d' ? 'static' : ''}`} onKeyDown={onKey} role="group" aria-label="Living Systems Atlas: four layers of engineering work">
      {mode !== '3d' && <StaticAtlas selected={selected} />}
      {LAYERS.map((l, i) => (
        <button
          key={l.id}
          ref={(b) => {
            if (b) labels.current[l.id] = b;
          }}
          type="button"
          className="atlas-label"
          aria-pressed={selected === l.id}
          aria-controls={selected ? 'layer-panel' : undefined}
          style={{ left: `${STATIC_POS[l.id][0]}%`, top: `${STATIC_POS[l.id][1]}%`, ['--i' as string]: i }}
          onClick={() => onSelect(selected === l.id ? null : l.id)}
          onMouseEnter={() => sceneRef.current?.hover(l.id)}
          onMouseLeave={() => sceneRef.current?.hover(null)}
          onFocus={() => sceneRef.current?.hover(l.id)}
          onBlur={() => sceneRef.current?.hover(null)}
        >
          {l.label}
        </button>
      ))}
      <span ref={tipLine} className="atlas-tip-line" aria-hidden="true" style={{ display: mode === '3d' ? undefined : 'none' }} />
      <span ref={tipNode} className="atlas-tip-node" aria-hidden="true" style={{ display: mode === '3d' ? undefined : 'none' }} />
      <Link ref={tipBox} to="/work/processing-portal-match-maker" className="atlas-tip" style={{ right: '2%', top: '3%' }}>
        <Icon name="layers" />
        <span>
          Processing Portal · {pp.value} applications
          <small>Reported by the live system, Dec 2026</small>
        </span>
      </Link>
      <div className="atlas-controls no-print" aria-label="Model controls">
        {mode === '3d' && (
          <>
            <button type="button" onClick={() => sceneRef.current?.rotate(-12)} aria-label="Rotate model left"><Icon name="rot-l" /></button>
            <button type="button" onClick={() => sceneRef.current?.rotate(12)} aria-label="Rotate model right"><Icon name="rot-r" /></button>
            <button type="button" onClick={() => sceneRef.current?.zoom(1.12)} aria-label="Zoom in"><Icon name="plus" /></button>
            <button type="button" onClick={() => sceneRef.current?.zoom(1 / 1.12)} aria-label="Zoom out"><Icon name="minus" /></button>
            <button type="button" onClick={() => sceneRef.current?.reset()} aria-label="Reset view"><Icon name="reset" /></button>
          </>
        )}
        {mode === 'static' && !optIn && !forceStatic && (
          <button type="button" onClick={() => { setMode('loading'); setOptIn(true); }} style={{ padding: '0 12px' }}>View in 3D</button>
        )}
        <Link to="/work?view=list" className="btn btn-quiet" style={{ minHeight: 40, padding: '0 12px' }}>
          <Icon name="list" /> List view
        </Link>
      </div>
      {mode === '3d' && <p className="atlas-hint">Drag to turn · select a layer</p>}
    </div>
  );
}

/** Lightweight drawing of the same four-layer model for no-WebGL, low-power and pre-load states. */
function StaticAtlas({ selected }: { selected: LayerId | null }) {
  const ys: Record<LayerId, number> = { data: 24, intelligence: 44, workflows: 63, products: 82 };
  return (
    <svg className="atlas-fallback" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {LAYERS.map((l) => {
        const y = ys[l.id];
        const dim = selected && selected !== l.id ? 0.35 : 1;
        const pts = `32,${y} 65,${y - 8} 98,${y} 65,${y + 8}`;
        return (
          <g key={l.id} opacity={dim}>
            <polygon points={`32,${y} 65,${y + 8} 65,${y + 9.4} 32,${y + 1.4}`} fill="#2d2b25" />
            <polygon points={`65,${y + 8} 98,${y} 98,${y + 1.4} 65,${y + 9.4}`} fill="#3a372f" />
            <polygon points={pts} fill="#d8d1bd" stroke="#f4efe2" strokeWidth="0.15" />
            {l.id === 'data' && [0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={50 + i * 4} y={y - 9 - (i % 3) * 2} width="2.6" height={7 + (i % 3) * 2} fill="#dfe6dd" fillOpacity="0.35" stroke="#eee8d7" strokeWidth="0.12" />)}
            {l.id === 'intelligence' && <rect x="61" y={y - 8} width="8" height="8" fill="#d9fa39" fillOpacity={selected === 'intelligence' ? 0.7 : 0.45} stroke="#d9fa39" strokeWidth="0.2" />}
            {l.id === 'workflows' && <path d={`M42 ${y + 1} Q 56 ${y - 5} 65 ${y - 3} T 88 ${y - 1}`} stroke="#eee8d7" strokeWidth="0.5" fill="none" />}
            {l.id === 'products' && [0, 1, 2].map((i) => <rect key={i} x={54 + i * 8} y={y - 6} width="6" height="5" fill="#f2d9a6" fillOpacity="0.5" stroke="#eee8d7" strokeWidth="0.12" />)}
          </g>
        );
      })}
    </svg>
  );
}
