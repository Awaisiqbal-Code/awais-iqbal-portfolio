import { useCallback } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Deck } from '../components/pitch/Deck';
import { PitchCard } from '../components/pitch/PitchCard';
import { pitchFor, PITCHES } from '../content/pitches';
import { GROUPS, projectBySlug } from '../content/projects';
import { Icon } from '../components/ui';
import NotFound from './NotFound';

export default function Pitch() {
  const { slug = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const p = pitchFor(slug);
  const proj = projectBySlug(slug);
  const start = Math.max(0, (Number(params.get('s')) || 1) - 1);
  const onSlide = useCallback(
    (i: number) => {
      const cur = Number(params.get('s')) || 1;
      if (cur === i + 1) return;
      const n = new URLSearchParams(params);
      if (i === 0) n.delete('s');
      else n.set('s', String(i + 1));
      setParams(n, { replace: true, preventScrollReset: true });
    },
    [params, setParams],
  );
  if (!p || !proj) return <NotFound />;
  const others = Object.keys(PITCHES).filter((k) => k !== slug).slice(0, 3);

  return (
    <article>
      <section className="section" style={{ paddingTop: 'var(--s9)', paddingBottom: 'var(--s7)' }}>
        <div className="wrap pitch-head">
          <div className="stack">
            <nav aria-label="Breadcrumb" className="meta">
              <Link to="/pitches">Pitches</Link> <span aria-hidden="true">/</span> {GROUPS[proj.group].label}
            </nav>
            <h1 className="h1">{p.title}: the pitch</h1>
            <p className="lede">Why this project is different, in {p.slides.length} slides. Use the arrow keys or swipe, open the talk track for the narration, or present it full screen.</p>
          </div>
          <div className="row">
            <Link to={`/work/${slug}`} className="btn btn-secondary"><Icon name="file" /> Full case file</Link>
            {proj.demo && <Link to={`/lab/${proj.demo}`} className="btn btn-secondary"><Icon name="play" /> Try the demo</Link>}
          </div>
        </div>
      </section>

      <section className="wrap" aria-label="Presentation">
        <Deck key={slug} pitch={p} initial={start} onSlide={onSlide} />
        <p className="meta" style={{ marginTop: 'var(--s5)' }}>
          Every claim here comes from the case file and its sources; figures marked owner-reported were not independently checked. Screens use demo data or owner-supplied screenshots.
        </p>
      </section>

      <section className="section" aria-labelledby="more-title">
        <div className="wrap">
          <div className="row" style={{ justifyContent: 'space-between', marginBottom: 'var(--s7)' }}>
            <h2 id="more-title" className="h2">More pitches</h2>
            <Link to="/pitches" className="btn btn-quiet">All {Object.keys(PITCHES).length} <Icon name="arrow-r" /></Link>
          </div>
          <div className="pgrid">{others.map((k, i) => <PitchCard key={k} slug={k} i={i} />)}</div>
        </div>
      </section>
    </article>
  );
}
