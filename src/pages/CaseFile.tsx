import { Link, useParams } from 'react-router-dom';
import { GROUPS, PROJECTS, projectBySlug } from '../content/projects';
import { metric, VERIFICATION_LABEL } from '../content/evidence';
import { Diagram } from '../components/work/Diagram';
import { ExternalLink, Icon } from '../components/ui';
import { Tour } from '../components/work/Tour';
import { TOURS } from '../content/tours';
import { compareOf, pitchFor, statementOf } from '../content/pitches';
import NotFound from './NotFound';

const SRC: Record<string, string> = { 'repo-verified': 'Stated in public repository', 'owner-reported': 'Owner-reported', 'code-verified': 'Confirmed in source' };

export default function CaseFile() {
  const { slug = '' } = useParams();
  const p = projectBySlug(slug);
  if (!p) return <NotFound />;
  const pitch = pitchFor(p.slug);
  const cmp = pitch && compareOf(pitch);
  const idea = pitch && statementOf(pitch);
  const idx = PROJECTS.indexOf(p);
  const next = PROJECTS[(idx + 1) % PROJECTS.length];
  const sections = [
    ['overview', 'Overview'],
    ['architecture', 'Architecture'],
    ['engineering', 'Engineering'],
    ['proof', 'Proof'],
    ...(p.roadmap ? [['roadmap', 'Roadmap']] : []),
    ...(p.demo ? [['demo', 'Demo']] : []),
  ];

  return (
    <article>
      <section className="section" style={{ paddingBottom: 'var(--s9)' }}>
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="meta" style={{ marginBottom: 20 }}>
            <Link to="/work">Work</Link> <span aria-hidden="true">/</span> {GROUPS[p.group].label}
          </nav>
          <div className="case-hero">
            <div className="stack">
              <h1 className="h1">{p.title}</h1>
              <p className="lede">{p.short}</p>
              <div className="row" style={{ paddingTop: 6 }}>
                {p.demo && (
                  <Link to={`/lab/${p.demo}`} className="btn btn-primary"><Icon name="play" /> Try the demo</Link>
                )}
                {pitch && (
                  <Link to={`/work/${p.slug}/pitch`} className={`btn ${p.demo ? 'btn-secondary' : 'btn-primary'}`}>
                    <Icon name="play" /> Watch the pitch <span className="sr-only">({pitch.slides.length} slides)</span>
                  </Link>
                )}
                {p.links.filter((l) => l.kind === 'repo').map((l) => (
                  <ExternalLink key={l.href} href={l.href} className="btn btn-secondary">
                    <Icon name="github" /> {l.label}
                  </ExternalLink>
                ))}
              </div>
            </div>
            <dl className="facts">
              <div><dt>Status</dt><dd>{p.status} <span className={`verif ${p.statusSource === 'owner-reported' ? 'owner' : ''}`}>{SRC[p.statusSource]}</span></dd></div>
              <div><dt>Role</dt><dd>{p.role}</dd></div>
              <div><dt>Users</dt><dd>{p.users}</dd></div>
              <div><dt>Stack</dt><dd>{p.stack.join(' · ')}</dd></div>
            </dl>
          </div>
        </div>
      </section>

      <nav className="case-nav" aria-label="Case file sections">
        <div className="wrap">
          <ul>
            {sections.map(([id, label]) => (
              <li key={id}><a href={`#${id}`} onClick={(e) => { e.preventDefault(); const t = document.getElementById(id); t?.scrollIntoView(); t?.focus({ preventScroll: true }); }}>{label}</a></li>
            ))}
          </ul>
        </div>
      </nav>

      {TOURS[p.slug] && (
        <section className="wrap" style={{ paddingTop: 'var(--s9)' }} data-reveal>
          <Tour steps={TOURS[p.slug]} title={p.title} />
        </section>
      )}

      {pitch && (cmp || idea) && (
        <section className="wrap" style={{ paddingTop: 'var(--s9)' }} aria-labelledby="diff-title">
          <div className="diff" data-reveal>
            <div className="diff-head">
              <p className="label">Why it’s different</p>
              <h2 id="diff-title" className="h2">{idea ? idea.text : cmp?.h}</h2>
              <Link to={`/work/${p.slug}/pitch`} className="btn btn-quiet">See the full pitch <Icon name="arrow-r" /></Link>
            </div>
            {cmp && (
              <table className="diff-table">
                <thead><tr><th scope="col"><span className="sr-only">Aspect</span></th><th scope="col">{cmp.them ?? 'The usual way'}</th><th scope="col" className="us">{pitch.short}</th></tr></thead>
                <tbody>{cmp.rows.map(([k, a, b]) => <tr key={k}><th scope="row">{k}</th><td data-l={cmp.them ?? 'The usual way'}>{a}</td><td className="us" data-l={pitch.short}>{b}</td></tr>)}</tbody>
              </table>
            )}
          </div>
        </section>
      )}

      <section className="section">
        <div className="wrap case-body">
          <div>
            <div tabIndex={-1} id="overview" className="blk">
              <h2 className="h2">The problem</h2>
              <div className="prose" style={{ color: 'var(--paper-muted)' }}>
                <p>{p.problem}</p>
              </div>
              <h3 className="h3" style={{ marginTop: 'var(--s8)', marginBottom: 'var(--s4)' }}>What was built</h3>
              <ul className="bullets">{p.solution.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>

            <div tabIndex={-1} id="architecture" className="blk">
              <h2 className="h2">Architecture</h2>
              {p.architecture.nodes.length ? (
                <Diagram arch={p.architecture} title={p.title} />
              ) : (
                <p className="notice">{p.architecture.caption}</p>
              )}
            </div>

            <div tabIndex={-1} id="engineering" className="blk">
              <h2 className="h2">Engineering decisions</h2>
              {p.workflows.length > 0 && (
                <>
                  <h3 className="h3" style={{ marginBottom: 'var(--s4)' }}>Key workflows</h3>
                  <ul className="bullets" style={{ marginBottom: 'var(--s8)' }}>{p.workflows.map((s) => <li key={s}>{s}</li>)}</ul>
                </>
              )}
              {p.tradeoffs.length > 0 && (
                <>
                  <h3 className="h3" style={{ marginBottom: 'var(--s4)' }}>Trade-offs</h3>
                  <ul className="bullets" style={{ marginBottom: 'var(--s8)' }}>{p.tradeoffs.map((s) => <li key={s}>{s}</li>)}</ul>
                </>
              )}
              <h3 className="h3" style={{ marginBottom: 'var(--s4)' }}>Privacy and security</h3>
              <ul className="bullets">{p.privacy.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>

            <div tabIndex={-1} id="proof" className="blk">
              <h2 className="h2">Proof and limits</h2>
              {p.metrics.length > 0 ? (
                <div className="metric-list" style={{ marginBottom: 'var(--s8)' }}>
                  {p.metrics.map((id) => {
                    const m = metric(id);
                    return (
                      <div key={id}>
                        <p><span className="v">{m.value}</span> <span style={{ marginLeft: 8 }}>{m.label}</span></p>
                        <p className="meta">{m.scope}. {m.period}. Source: {m.source}. <span className={`verif ${m.verification === 'owner-reported' ? 'owner' : ''}`}>{VERIFICATION_LABEL[m.verification]}</span></p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="meta" style={{ marginBottom: 'var(--s6)' }}>No usage figures are claimed for this project.</p>
              )}
              <h3 className="h3" style={{ marginBottom: 'var(--s4)' }}>Limitations</h3>
              <ul className="bullets">{p.limitations.map((s) => <li key={s}>{s}</li>)}</ul>
              {p.next.length > 0 && (
                <>
                  <h3 className="h3" style={{ marginTop: 'var(--s8)', marginBottom: 'var(--s4)' }}>Possible next steps <span className="meta">(not delivered)</span></h3>
                  <ul className="bullets">{p.next.map((s) => <li key={s}>{s}</li>)}</ul>
                </>
              )}
              <p className="meta" style={{ marginTop: 'var(--s7)' }}>Evidence: {p.evidenceNote} Stack source: {p.stackSource}.</p>
            </div>

            {p.roadmap && (
              <div tabIndex={-1} id="roadmap" className="blk roadmap">
                <p className="label"><span className="badge-dev">{p.roadmap.status}</span></p>
                <h2 className="h2">{p.roadmap.version}</h2>
                <p className="lede" style={{ margin: '12px 0 24px' }}>{p.roadmap.intro}</p>
                <ol className="road">
                  {p.roadmap.steps.map(([h, t], i) => (
                    <li key={h}><span className="n">{String(i + 1).padStart(2, '0')}</span><h3>{h}</h3><p>{t}</p></li>
                  ))}
                </ol>
                <p className="meta" style={{ marginTop: 'var(--s6)' }}>{p.roadmap.outcome}</p>
              </div>
            )}

            {p.demo && (
              <div tabIndex={-1} id="demo" className="blk panel">
                <h2 className="h2">Run it</h2>
                <p style={{ margin: '12px 0 20px', color: 'var(--paper-muted)' }}>An illustrative simulation of the documented rules on synthetic data. It is not production output.</p>
                <Link to={`/lab/${p.demo}`} className="btn btn-primary"><Icon name="play" /> Open the demo</Link>
              </div>
            )}
          </div>

          <aside aria-label="Summary">
            <div className="panel stack">
              <p className="label">At a glance</p>
              <p>{p.short}</p>
              <div className="tags">{p.stack.map((s) => <span key={s} className="chip">{s}</span>)}</div>
              {p.links.length > 0 ? (
                <ul className="bullets" style={{ gap: 8 }}>
                  {p.links.map((l) => (
                    <li key={l.href}><ExternalLink href={l.href}>{l.label}</ExternalLink></li>
                  ))}
                </ul>
              ) : (
                <p className="meta">No public source or live link available.</p>
              )}
              <Link to="/contact" className="btn btn-secondary">Ask about this project</Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="section">
        <div className="wrap row" style={{ justifyContent: 'space-between' }}>
          <Link to="/work" className="btn btn-quiet">All work</Link>
          <Link to={`/work/${next.slug}`} className="btn btn-secondary">
            Next: {next.title} <Icon name="arrow-r" />
          </Link>
        </div>
      </section>
    </article>
  );
}
