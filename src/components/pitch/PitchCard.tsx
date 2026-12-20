import { Link } from 'react-router-dom';
import { pitchFor, statementOf } from '../../content/pitches';
import { projectBySlug } from '../../content/projects';
import { asset, Icon } from '../ui';

/** A miniature title slide that opens the project's pitch. */
export function PitchCard({ slug, i = 0 }: { slug: string; i?: number }) {
  const p = pitchFor(slug);
  const proj = projectBySlug(slug);
  if (!p || !proj) return null;
  const cover = p.slides[0];
  const st = statementOf(p);
  const img = cover.kind === 'cover' ? cover.img : undefined;
  return (
    <Link to={`/work/${slug}/pitch`} className="pcard" data-reveal style={{ ['--i' as string]: i }}>
      <span className="pcard-face">
        {img ? <img src={asset(img.replace('.webp', '-720.webp'))} alt="" loading="lazy" /> : cover.kind === 'cover' && <span className="pcard-mark"><b>{cover.mark}</b><small>{cover.markcap}</small></span>}
        <span className="pcard-eyebrow">{cover.kind === 'cover' ? cover.eyebrow : ''}</span>
        <span className="pcard-title">{p.title}<span className="dot">.</span></span>
      </span>
      <span className="pcard-line">{st ? `“${st.text}”` : proj.short}</span>
      <span className="pcard-meta">
        <span>{p.slides.length} slides · about {Math.max(1, Math.round(p.slides.length * 0.3))} min</span>
        <span className="pcard-go">Watch the pitch <Icon name="arrow-r" /></span>
      </span>
    </Link>
  );
}
