import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import type { Pitch, Slide } from '../../content/pitches';
import { asset, Icon } from '../ui';

const linkish = (v: string) => (v.startsWith('github.com/') ? `https://${v}` : v.includes('@') && !v.includes(' ') ? `mailto:${v}` : null);

function Foot({ name, n, total }: { name: string; n: number; total: number }) {
  return (
    <p className="pz-foot" aria-hidden="true">
      <span>{name}</span>
      <span>{String(n).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
    </p>
  );
}

function SlideBody({ s, p }: { s: Slide; p: Pitch }) {
  switch (s.kind) {
    case 'cover':
      return (
        <div className="pz-cover">
          <div className="pz-cover-text">
            <p className="pz-eyebrow">{s.eyebrow}</p>
            <h2 className="pz-title">{s.title}<span className="dot">.</span></h2>
            <p className="pz-lede">{s.lede}</p>
            <p className="pz-by">Awais Iqbal · AI &amp; Generative AI Developer</p>
          </div>
          {s.img ? (
            <img className="pz-cover-shot" src={asset(s.img)} alt={s.alt ?? ''} />
          ) : (
            <div className="pz-mark"><p className="pz-mark-v">{s.mark}</p><p>{s.markcap}</p></div>
          )}
        </div>
      );
    case 'statement':
      return (
        <>
          <p className="pz-eyebrow">{s.eyebrow}</p>
          <p className="pz-statement">{s.text}</p>
        </>
      );
    case 'cards':
      return (
        <>
          <p className="pz-eyebrow">{s.eyebrow}</p>
          <h2 className="pz-h">{s.h}</h2>
          <div className="pz-body">
            <div className={`pz-cards n${s.items.length}`}>
              {s.items.map(([h, t]) => <div key={h} className="pz-card"><h3>{h}</h3><p>{t}</p></div>)}
            </div>
            {s.note && <p className="pz-note">{s.note}</p>}
          </div>
        </>
      );
    case 'flow':
      return (
        <>
          <p className="pz-eyebrow">{s.eyebrow}</p>
          <h2 className="pz-h">{s.h}</h2>
          <div className="pz-body">
            <ol className={`pz-flow c${s.cols ?? s.items.length}`}>
              {s.items.map(([h, t], i) => (
                <li key={h} className={s.hot?.includes(i) ? 'hot' : undefined}>
                  <span className="n">{String(i + 1).padStart(2, '0')}</span><h3>{h}</h3><p>{t}</p>
                </li>
              ))}
            </ol>
            {s.pills && <p className="pz-pills">{s.pills.map((x, i) => <span key={x} className={i === 0 ? 'on' : undefined}>{x}</span>)}</p>}
            {s.note && <p className="pz-note">{s.note}</p>}
          </div>
        </>
      );
    case 'split':
      return (
        <div className="pz-split">
          <div>
            <p className="pz-eyebrow">{s.eyebrow}</p>
            <h2 className="pz-h">{s.h}</h2>
            <ul className="pz-list">{s.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
          </div>
          <img className="pz-shot" src={asset(s.img)} alt={s.alt} loading="lazy" />
        </div>
      );
    case 'compare':
      return (
        <>
          <p className="pz-eyebrow">{s.eyebrow}</p>
          <h2 className="pz-h">{s.h}</h2>
          <div className="pz-body">
            <table className="pz-cmp">
              <thead><tr><th scope="col"><span className="sr-only">Aspect</span></th><th scope="col">{s.them ?? 'The usual way'}</th><th scope="col" className="us">{p.short}</th></tr></thead>
              <tbody>
                {s.rows.map(([k, a, b]) => (
                  <tr key={k}><th scope="row">{k}</th><td data-l={s.them ?? 'The usual way'}>{a}</td><td className="us" data-l={p.short}>{b}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      );
    case 'nums':
      return (
        <>
          <p className="pz-eyebrow">{s.eyebrow}</p>
          <h2 className="pz-h">{s.h}</h2>
          <div className="pz-body">
            <div className={`pz-nums n${s.items.length}${s.small ? ' small' : ''}`}>
              {s.items.map(([v, l, d]) => <div key={l}><p className="v">{v}</p><h3>{l}</h3><p>{d}</p></div>)}
            </div>
            <p className="pz-note">{s.source}</p>
          </div>
        </>
      );
    case 'trio':
      return (
        <>
          <p className="pz-eyebrow">{s.eyebrow}</p>
          <h2 className="pz-h">{s.h}</h2>
          <div className="pz-body">
            <div className="pz-trio">
              {s.items.map(([u, a, h, t]) => <figure key={h}><img src={asset(u)} alt={a} loading="lazy" /><figcaption><h3>{h}</h3><p>{t}</p></figcaption></figure>)}
            </div>
          </div>
        </>
      );
    case 'close':
      return (
        <>
          <p className="pz-eyebrow">{s.eyebrow}</p>
          <h2 className="pz-h">{s.h}</h2>
          <div className="pz-body">
            {s.next && (
              <div className="pz-cards n2 pz-next">
                {s.next.map(([h, t]) => <div key={h} className="pz-card"><h3>{h}</h3><p>{t}</p></div>)}
              </div>
            )}
            <dl className="pz-links">
              {s.links.map(([k, v]) => {
                const href = linkish(v);
                return <div key={k}><dt>{k}</dt><dd>{href ? <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{v}</a> : v}</dd></div>;
              })}
            </dl>
          </div>
        </>
      );
  }
}

const tone = (s: Slide) => (s.kind === 'statement' ? 'acid' : 'tone' in s && s.tone === 'light' ? 'light' : 'dark');

/**
 * A pitch deck rendered with the site's own components.
 * Without JavaScript every slide shows as a stacked page; with it, one slide at a time
 * with arrow keys, swipe, a progress rail, a talk track and full screen.
 */
export function Deck({ pitch, initial = 0, onSlide }: { pitch: Pitch; initial?: number; onSlide?: (i: number) => void }) {
  const n = pitch.slides.length;
  // the server always renders slide 1; a deep-linked slide is applied after hydration
  const [i, setI] = useState(0);
  useEffect(() => { setI(Math.min(Math.max(initial, 0), n - 1)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [mode, setMode] = useState<'deck' | 'all'>('deck');
  const [talk, setTalk] = useState(false);
  const [full, setFull] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const swipe = useRef<number | null>(null);

  const go = useCallback((k: number) => setI(Math.max(0, Math.min(n - 1, k))), [n]);
  const synced = useRef(false);
  useEffect(() => {
    if (!synced.current) { synced.current = true; return; } // don't overwrite the deep link before it is applied
    onSlide?.(i);
  }, [i, onSlide]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (mode !== 'deck' || e.altKey || e.ctrlKey || e.metaKey || t.closest('input, textarea, select, [contenteditable]')) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && box.current?.contains(t))) { e.preventDefault(); setI((x) => Math.min(n - 1, x + 1)); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); setI((x) => Math.max(0, x - 1)); }
      else if (e.key === 'Home' && box.current?.contains(t)) setI(0);
      else if (e.key === 'End' && box.current?.contains(t)) setI(n - 1);
      else if (e.key.toLowerCase() === 'f' && !e.shiftKey) toggleFull();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    const onFs = () => setFull(document.fullscreenElement === box.current);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  function toggleFull() {
    const el = box.current;
    if (!el?.requestFullscreen) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else { setMode('deck'); el.requestFullscreen().catch(() => {}); }
  }

  const down = (e: RPointerEvent) => { if (e.pointerType !== 'mouse') swipe.current = e.clientX; };
  const up = (e: RPointerEvent) => {
    if (swipe.current == null) return;
    const dx = e.clientX - swipe.current;
    swipe.current = null;
    if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1));
  };

  const s = pitch.slides[i];
  const notes = s.notes;

  return (
    <div ref={box} className={`pz ${mode} ${full ? 'full' : ''}`} role="region" aria-roledescription="presentation" aria-label={`${pitch.title} pitch`}>
      <noscript><style dangerouslySetInnerHTML={{ __html: '.pz .pz-slide{display:flex!important}.pz-bar{display:none!important}' }} /></noscript>
      <div className="pz-stage" onPointerDown={down} onPointerUp={up}>
        {pitch.slides.map((sl, k) => (
          <section
            key={sl.id}
            id={`slide-${sl.id}`}
            className={`pz-slide ${tone(sl)} k-${sl.kind} ${k === i ? 'on' : ''}`}
            aria-roledescription="slide"
            aria-label={`${k + 1} of ${n}`}
            aria-hidden={mode === 'deck' && k !== i ? true : undefined}
          >
            <SlideBody s={sl} p={pitch} />
            <Foot name={pitch.title} n={k + 1} total={n} />
          </section>
        ))}
      </div>

      <div className="pz-bar" role="group" aria-label="Slide controls">
        <button type="button" className="pz-btn" onClick={() => go(i - 1)} disabled={i === 0 || mode === 'all'} aria-label="Previous slide"><Icon name="arrow-r" /></button>
        <p className="pz-count" aria-live="polite"><b>{String(i + 1).padStart(2, '0')}</b> / {String(n).padStart(2, '0')}</p>
        <button type="button" className="pz-btn next" onClick={() => go(i + 1)} disabled={i === n - 1 || mode === 'all'} aria-label="Next slide"><Icon name="arrow-r" /></button>
        <ol className="pz-rail" aria-label="Go to slide">
          {pitch.slides.map((sl, k) => (
            <li key={sl.id}>
              <button type="button" className={k === i ? 'on' : k < i ? 'past' : undefined} aria-current={k === i ? 'step' : undefined} aria-label={`Slide ${k + 1}: ${'h' in sl ? sl.h : 'title' in sl ? sl.title : sl.kind === 'statement' ? sl.text : ''}`} onClick={() => { setMode('deck'); go(k); }} />
            </li>
          ))}
        </ol>
        <div className="pz-tools">
          <button type="button" className="pz-tool" aria-pressed={talk} onClick={() => setTalk((v) => !v)}>Talk track</button>
          <button type="button" className="pz-tool" aria-pressed={mode === 'all'} onClick={() => setMode((m) => (m === 'all' ? 'deck' : 'all'))}>All slides</button>
          <button type="button" className="pz-tool" onClick={toggleFull} aria-label={full ? 'Exit full screen' : 'Present full screen'}>{full ? 'Exit' : 'Present'}</button>
        </div>
      </div>
      {talk && mode === 'deck' && (
        <p className="pz-talk" aria-live="polite">{notes ?? 'No talk track for this slide: it speaks for itself.'}</p>
      )}
    </div>
  );
}
