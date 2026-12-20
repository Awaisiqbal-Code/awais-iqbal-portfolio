import { Link } from 'react-router-dom';
import { PitchCard } from '../components/pitch/PitchCard';
import { PROJECTS } from '../content/projects';
import { pitchFor } from '../content/pitches';
import { Icon } from '../components/ui';

export default function Pitches() {
  const slugs = PROJECTS.map((p) => p.slug).filter((s) => pitchFor(s));
  return (
    <>
      <section className="section" style={{ paddingBottom: 'var(--s8)' }}>
        <div className="wrap stack">
          <p className="label">Pitches</p>
          <h1 className="h1">Every project, in two minutes</h1>
          <p className="lede">
            A case file explains how something was built. A pitch explains why it matters: the problem, the one idea behind the solution, and how it compares with the usual way of doing it. Pick one, or read the full case file when you want the detail.
          </p>
          <div className="row" style={{ paddingTop: 6 }}>
            <Link to="/work" className="btn btn-secondary">Browse case files <Icon name="arrow-r" /></Link>
          </div>
        </div>
      </section>
      <section className="wrap" aria-label="All pitches" style={{ paddingBottom: 'var(--s11)' }}>
        <div className="pgrid">{slugs.map((s, i) => <PitchCard key={s} slug={s} i={i % 3} />)}</div>
      </section>
    </>
  );
}
