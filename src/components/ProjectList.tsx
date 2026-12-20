import { useRef, useState } from 'react';
import type React from 'react';
import { Link } from 'react-router-dom';
import { GROUPS } from '../content/projects';
import { TOURS } from '../content/tours';
import { pitchFor } from '../content/pitches';
import type { Project } from '../content/types';
import { Icon, asset } from './ui';

const preview = (slug: string) => {
  const t = TOURS[slug];
  if (!t?.length) return null;
  return t[slug === 'processing-portal-match-maker' ? 9 : 0];
};

export function ProjectList({ projects }: { projects: Project[] }) {
  const [hover, setHover] = useState<string | null>(null);
  const float = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    const f = float.current;
    if (!f || e.pointerType !== 'mouse') return;
    f.style.transform = `translate(${e.clientX + 24}px, ${e.clientY - 90}px)`;
  };
  const img = hover ? preview(hover) : null;
  return (
    <div onPointerMove={move} onPointerLeave={() => setHover(null)} style={{ position: 'relative' }}>
      <ul className="plist">
        {projects.map((p, i) => (
          <li key={p.slug} data-reveal style={{ ['--i' as string]: i }}>
            <Link to={`/work/${p.slug}`} className="prow" onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(p.slug)} onFocus={() => setHover(null)}>
              <span className="t">{p.title}</span>
              <span className="d">{p.short}</span>
              <span className="g">
                {GROUPS[p.group].label}
                {p.demo ? ' · demo' : ''}
                {TOURS[p.slug] ? ` · ${TOURS[p.slug].length} screens` : ''}
                {pitchFor(p.slug) ? ' · pitch' : ''}
              </span>
              <span className="arrow" aria-hidden="true"><Icon name="arrow-r" /></span>
            </Link>
          </li>
        ))}
      </ul>
      <div ref={float} className={`float-preview ${img ? 'on' : ''}`} aria-hidden="true">
        {projects.map((p) => {
          const st = preview(p.slug);
          return st ? <img key={p.slug} src={asset(`media/tour/${st.file}-720.webp`)} alt="" className={hover === p.slug ? 'on' : ''} loading="lazy" /> : null;
        })}
      </div>
    </div>
  );
}
