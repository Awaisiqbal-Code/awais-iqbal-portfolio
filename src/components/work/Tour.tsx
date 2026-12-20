import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { TourStep } from '../../content/tours';
import { asset, Icon } from '../ui';

const STEP_MS = 4200;

/** Guided screen tour: step picker, prev/next, swipe, arrow keys, optional autoplay, full-size view. */
export function Tour({ steps, title, label = 'Screen tour' }: { steps: TourStep[]; title: string; label?: string }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [held, setHeld] = useState(false);
  const dlg = useRef<HTMLDialogElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const swipe = useRef<number | null>(null);
  const n = steps.length;
  const s = steps[i];
  const go = useCallback((k: number) => setI((x) => Math.max(0, Math.min(n - 1, k ?? x))), [n]);

  useEffect(() => {
    if (!playing || held) return;
    if (i >= n - 1) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setI((x) => x + 1), STEP_MS);
    return () => clearTimeout(t);
  }, [playing, held, i, n]);

  useEffect(() => {
    // scroll only the thumbnail rail sideways; never move the page
    const r = rail.current;
    const el = r?.children[i] as HTMLElement | undefined;
    if (r && el) r.scrollTo({ left: el.offsetLeft - r.clientWidth / 2 + el.clientWidth / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [i]);

  // warm the next image so steps change without a blank frame
  useEffect(() => {
    const nx = steps[i + 1];
    if (nx) new Image().src = asset(`media/tour/${nx.file}.webp`);
  }, [i, steps]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
  };
  const down = (e: PointerEvent) => (swipe.current = e.clientX);
  const up = (e: PointerEvent) => {
    if (swipe.current === null) return;
    const dx = e.clientX - swipe.current;
    swipe.current = null;
    if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1));
  };

  return (
    <section className="tour" aria-label={`${label}: ${title}`} onKeyDown={onKey} onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <div className="tour-top">
        <p className="label" style={{ color: 'var(--acid)' }}>{label} · {n > 1 ? `${n} steps` : '1 screen'}</p>
        {n > 1 && (
          <div className="row" style={{ gap: 8 }}>
            <label className="sr-only" htmlFor={`step-${title}`}>Jump to step</label>
            <select id={`step-${title}`} className="select" style={{ minHeight: 40, width: 'auto', maxWidth: 260 }} value={i} onChange={(e) => go(Number(e.target.value))}>
              {steps.map((st, k) => <option key={st.file} value={k}>{k + 1} · {st.title}</option>)}
            </select>
            <button type="button" className="btn btn-quiet" style={{ minHeight: 40, padding: '0 14px' }} aria-pressed={playing} onClick={() => { if (i >= n - 1) setI(0); setPlaying((p) => !p); }}>
              <Icon name={playing ? 'pause' : 'play'} /> {playing ? 'Pause' : 'Play tour'}
            </button>
          </div>
        )}
      </div>

      <div className="tour-frame">
        <div className="tour-chrome" aria-hidden="true"><i /><i /><i /><span>{title} — {s.title}</span></div>
        <button type="button" className="tour-stage" style={{ aspectRatio: `${s.w} / ${s.h}` }} onPointerDown={down} onPointerUp={up} onClick={() => dlg.current?.showModal()} aria-label={`Step ${i + 1} of ${n}: ${s.title}. Open full size`}>
          <img key={s.file} src={asset(`media/tour/${s.file}-720.webp`)} srcSet={`${asset(`media/tour/${s.file}-720.webp`)} 720w, ${asset(`media/tour/${s.file}.webp`)} 1440w`} sizes="(max-width: 900px) 94vw, 1100px" alt={`${s.title}: ${s.text}`} width={s.w} height={s.h} draggable={false} />
        </button>
        {playing && <div className="tour-progress" aria-hidden="true"><i key={`${i}-${held}`} style={{ animationDuration: `${STEP_MS}ms`, animationPlayState: held ? 'paused' : 'running' }} /></div>}
      </div>

      <div className="tour-caption" aria-live="polite">
        <div>
          <p className="meta">{i + 1} / {n}</p>
          <h3 className="h3" style={{ fontFamily: 'var(--serif)', fontSize: 28, marginTop: 4 }}>{s.title}</h3>
          <p style={{ color: 'var(--paper-muted)', marginTop: 8, maxWidth: '64ch' }}>{s.text}</p>
          <p className="meta" style={{ marginTop: 10, fontSize: 13 }}>{s.source}. Click the image for full size{n > 1 ? ' · swipe or use arrow keys' : ''}.</p>
        </div>
        {n > 1 && (
          <div className="row" style={{ alignSelf: 'end' }}>
            <button type="button" className="btn btn-secondary" onClick={() => go(i - 1)} disabled={i === 0}>Previous</button>
            <button type="button" className="btn btn-primary" onClick={() => go(i + 1)} disabled={i === n - 1}>Next <Icon name="arrow-r" /></button>
          </div>
        )}
      </div>

      {n > 1 && (
        <div className="tour-rail" ref={rail} aria-label="All steps">
          {steps.map((st, k) => (
            <button key={st.file} type="button" aria-current={k === i ? 'step' : undefined} onClick={() => go(k)} aria-label={`Step ${k + 1}: ${st.title}`}>
              <img src={asset(`media/tour/${st.file}-720.webp`)} alt="" loading="lazy" width={160} height={100} />
              <span>{k + 1}</span>
            </button>
          ))}
        </div>
      )}

      <dialog ref={dlg} className="lightbox" aria-label={s.title} onClick={(e) => e.target === dlg.current && dlg.current?.close()} onKeyDown={onKey}>
        <div className="bar">
          <span>{i + 1}/{n} · {s.title}</span>
          <span className="row" style={{ gap: 6 }}>
            {n > 1 && <button type="button" className="btn btn-quiet" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Previous step"><Icon name="rot-l" /></button>}
            {n > 1 && <button type="button" className="btn btn-quiet" onClick={() => go(i + 1)} disabled={i === n - 1} aria-label="Next step"><Icon name="arrow-r" /></button>}
            <button type="button" className="btn btn-quiet" onClick={() => dlg.current?.close()}><Icon name="x" /> Close</button>
          </span>
        </div>
        <img src={asset(`media/tour/${s.file}.webp`)} alt={`${s.title}: ${s.text}`} width={s.w} height={s.h} loading="lazy" />
      </dialog>
    </section>
  );
}
