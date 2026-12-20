import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Atlas } from '../components/atlas/Atlas';
import { LayerPanel } from '../components/LayerPanel';
import { Icon, MetricDetails, SectionHead, resumeHref } from '../components/ui';
import { Tour } from '../components/work/Tour';
import { TOURS } from '../content/tours';
import { MatchCard } from '../components/lab/MatchCard';
import { metric } from '../content/evidence';
import { PROFILE, SKILLS } from '../content/profile';
import { PROJECTS, GROUPS } from '../content/projects';
import type { LayerId } from '../content/layers';
import { ProjectList } from '../components/ProjectList';
import { PitchCard } from '../components/pitch/PitchCard';

export default function Home() {
  const [selected, setSelected] = useState<LayerId | null>(null);
  const flagship = PROJECTS[0];
  const d = metric('vercel-deploys');
  const pr = metric('vercel-projects');

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1 id="hero-title" className="display">
              <span className="line" style={{ ['--i' as string]: 0 }}><span>I build</span></span>
              <span className="line" style={{ ['--i' as string]: 1 }}><span>what</span></span>
              <span className="line" style={{ ['--i' as string]: 2 }}><span>works<span className="dot">.</span></span></span>
            </h1>
            <p className="who rise" style={{ ['--d' as string]: '520ms' }}>
              <b>{PROFILE.name}</b>
              <span aria-hidden="true">—</span>
              <span>{PROFILE.title}</span>
            </p>
            <p className="lede rise" style={{ ['--d' as string]: '620ms' }}>{PROFILE.positioning}</p>
            <div className="row rise" style={{ gap: 12, marginTop: 6, ['--d' as string]: '720ms' }}>
              <Link to="/work" className="btn btn-primary">
                Explore the system <Icon name="arrow-ur" />
              </Link>
              <a href={resumeHref(PROFILE.resume)} className="btn btn-secondary" target="_blank" rel="noopener">
                View résumé <span className="sr-only">(PDF, opens in a new tab)</span>
              </a>
            </div>
            <p className="status rise" style={{ ['--d' as string]: '860ms' }}><i aria-hidden="true" /> Open to junior AI roles, internships and freelance work</p>
          </div>
          <div className="hero-stage">
            <Atlas selected={selected} onSelect={setSelected} />
          </div>
          {selected && (
            <div className="hero-panel">
              <LayerPanel selected={selected} onClear={() => setSelected(null)} />
            </div>
          )}
        </div>
      </section>

      <section aria-label="Evidence" className="wrap">
        <div className="proof">
          <div>
            <p className="num">
              {d.value} <em>/</em> {pr.value}
            </p>
            <p className="what">Vercel deployments / projects in 2026</p>
            <MetricDetails id="vercel-deploys" />
          </div>
          {(['pp-profiles', 'pp-applications', 'pp-documents'] as const).map((id) => {
            const m = metric(id);
            return (
              <div key={id} data-reveal>
                <p className="num">{m.value}</p>
                <p className="what">{m.label[0].toUpperCase() + m.label.slice(1)} in the Processing Portal</p>
                <MetricDetails id={id} />
              </div>
            );
          })}
        </div>
      </section>

      <section className="section live" aria-labelledby="live-title">
        <div className="wrap live-grid">
          <div className="stack" data-reveal>
            <p className="label">Live sample</p>
            <h2 id="live-title" className="h1">Logic you can <em>feel</em>.</h2>
            <p className="lede">This is the matching rule chain from the Processing Portal, running in your browser. Drag Sara’s CGPA: programmes she clearly misses drop out, unclear cases stay visible for a counsellor, and the fit score explains itself.</p>
            <ol className="steps">
              <li><span><b>Country &amp; level</b> must match.</span></li>
              <li><span><b>Subject</b> direct (40) or related (28).</span></li>
              <li><span><b>CGPA</b> (25) and <b>English</b> (15), never converted between scales.</span></li>
              <li><span><b>Open window</b> (10) and <b>apply link</b> (10).</span></li>
            </ol>
          </div>
          <div data-reveal style={{ ['--i' as string]: 2 }}><MatchCard /></div>
        </div>
      </section>

      <section className="section" aria-labelledby="work-title">
        <div className="wrap">
          <SectionHead label="Selected work" title={<span id="work-title">Systems in real use, documented honestly</span>}>
            Each case file shows the problem, Awais’s role, the decisions behind it and where each number comes from.
          </SectionHead>
          <div className="feature" data-reveal>
            <Tour steps={TOURS[flagship.slug].slice(8, 14)} title={flagship.title} label="Quick tour" />
            <div className="stack">
              <p className="label">Flagship · {GROUPS[flagship.group].label}</p>
              <h3 className="h2">{flagship.title}</h3>
              <p className="lede">{flagship.short}</p>
              <p style={{ color: 'var(--paper-muted)' }}>{flagship.solution[2]}</p>
              <div className="tags">
                {flagship.stack.slice(0, 5).map((s) => (
                  <span key={s} className="chip">{s}</span>
                ))}
              </div>
              <div className="row" style={{ paddingTop: 8 }}>
                <Link to={`/work/${flagship.slug}`} className="btn btn-primary">Read the case file <Icon name="arrow-r" /></Link>
                <Link to="/lab/match-maker" className="btn btn-secondary">Try Match Maker</Link>
              </div>
            </div>
          </div>
          <div style={{ marginTop: 'var(--s11)' }}>
            <ProjectList projects={PROJECTS.slice(1)} />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="pitch-title">
        <div className="wrap">
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'end', marginBottom: 'var(--s8)' }}>
            <SectionHead label="Pitches" title={<span id="pitch-title">Every project, in two minutes</span>}>
              Short presentations that make the case: the problem, the one idea, and how it beats the usual way.
            </SectionHead>
            <Link to="/pitches" className="btn btn-secondary" style={{ marginBottom: 'var(--s9)' }}>All pitches <Icon name="arrow-r" /></Link>
          </div>
          <div className="pgrid">
            {['processing-portal-match-maker', 'csr', 'atms'].map((s, i) => <PitchCard key={s} slug={s} i={i} />)}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="lab-title">
        <div className="wrap cta-band">
          <div className="stack">
            <p className="label">Proof Lab</p>
            <h2 id="lab-title" className="h2">Run the logic yourself</h2>
            <p className="lede">
              Change a sample student’s degree, CGPA or English score and watch the shortlist recalculate, with a reason for every programme kept or removed. All data is synthetic and clearly labelled.
            </p>
          </div>
          <div className="row" style={{ justifyContent: 'flex-start' }}>
            <Link to="/lab/match-maker" className="btn btn-primary"><Icon name="play" /> Open Match Maker</Link>
            <Link to="/lab/chat-audit" className="btn btn-secondary">Chat audit demo</Link>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="about-title">
        <div className="wrap split">
          <div className="stack">
            <p className="label">About</p>
            <h2 id="about-title" className="h2">Practical software, built for the people who use it</h2>
            <p style={{ color: 'var(--paper-muted)' }}>{PROFILE.summary}</p>
            <Link to="/about" className="btn btn-secondary" style={{ alignSelf: 'start', width: 'fit-content' }}>More about Awais</Link>
          </div>
          <div>
            <p className="label" style={{ marginBottom: 16 }}>Skills, by where they show up in code</p>
            <dl className="facts">
              {SKILLS.slice(0, 4).map((s) => (
                <div key={s.group}>
                  <dt>{s.group}</dt>
                  <dd>{s.items.join(', ')}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="cta-title">
        <div className="wrap cta-band">
          <div className="stack">
            <h2 id="cta-title" className="h1">Hiring or building something?</h2>
            <p className="lede">Open to AI and software internships, junior AI developer roles and freelance projects.</p>
          </div>
          <div className="row">
            <Link to="/contact" className="btn btn-primary"><Icon name="mail" /> Contact / Collaborate</Link>
            <Link to="/recruiter" className="btn btn-secondary">Recruiter view</Link>
          </div>
        </div>
      </section>
    </>
  );
}
