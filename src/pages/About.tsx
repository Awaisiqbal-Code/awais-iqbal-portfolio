import { Link } from 'react-router-dom';
import { PROFILE, SKILLS, SKILLS_LEARNING } from '../content/profile';
import { asset, ExternalLink, Icon, resumeHref } from '../components/ui';
import { projectBySlug } from '../content/projects';

export default function About() {
  return (
    <>
      <section className="section">
        <div className="wrap split">
          <div className="stack">
            <p className="label">About</p>
            <h1 className="h1">{PROFILE.name}</h1>
            <p className="lede">{PROFILE.title} · {PROFILE.location}</p>
            <div className="monogram">
              <img src={asset('awais-iqbal.jpg')} alt="Awais Iqbal" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }} />
            </div>
          </div>
          <div className="stack prose" style={{ maxWidth: '68ch' }}>
            <p style={{ fontSize: 19 }}>{PROFILE.summary}</p>
            <p style={{ color: 'var(--paper-muted)' }}>
              The work in this portfolio started from real operational problems — a consultancy drowning in spreadsheets, managers reading chats by hand, attendance registers nobody trusted — and each case file shows how those were turned into software people use. Where a number or status cannot be checked independently, it is labelled as owner-reported.
            </p>
            <div className="row" style={{ paddingTop: 8 }}>
              <a className="btn btn-primary" href={resumeHref(PROFILE.resume)} target="_blank" rel="noopener"><Icon name="file" /> View résumé <span className="sr-only">(PDF, opens in a new tab)</span></a>
              <Link className="btn btn-secondary" to="/contact">Contact</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="experience" aria-labelledby="ex">
        <div className="wrap split">
          <div className="stack">
            <h2 id="ex" className="h2">Experience</h2>
            <p style={{ color: 'var(--paper-muted)' }}>{PROFILE.experienceSource}.</p>
          </div>
          <div className="stack" style={{ gap: 'var(--s6)' }}>
            {PROFILE.experience.map((x) => (
              <article key={x.role} className="xp" data-reveal>
                <p className="xp-dates">{x.dates}</p>
                <h3 className="h3">{x.role}</h3>
                <p className="xp-org">{x.org}</p>
                <p style={{ color: 'var(--paper-muted)', marginTop: 10 }}>{x.text}</p>
                <p className="tags" style={{ marginTop: 14 }}>
                  {x.projects.map((sl) => { const p = projectBySlug(sl); return p ? <Link key={sl} className="chip" to={`/work/${sl}`}>{p.title}</Link> : null; })}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="skills" aria-labelledby="sk">
        <div className="wrap split">
          <div className="stack">
            <h2 id="sk" className="h2">Skills, grouped by evidence</h2>
            <p style={{ color: 'var(--paper-muted)' }}>Every skill below appears in a public repository listed in the case files. No proficiency bars: the projects are the measure.</p>
          </div>
          <div>
            <dl className="facts">
              {SKILLS.map((s) => (
                <div key={s.group} style={{ gridTemplateColumns: '10em minmax(0,1fr)' }}>
                  <dt>{s.group}</dt>
                  <dd>
                    {s.items.join(', ')}
                    <span className="meta" style={{ display: 'block', marginTop: 4 }}>Seen in: {s.evidence}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="meta" style={{ marginTop: 16 }}>{SKILLS_LEARNING}</p>
          </div>
        </div>
      </section>

      <section className="section" id="training" aria-labelledby="tr">
        <div className="wrap split">
          <div className="stack">
            <h2 id="tr" className="h2">Education, certificates and recognition</h2>
            <p style={{ color: 'var(--paper-muted)' }}>Stated exactly as they stand. Applications are not wins, and courses in progress are not completed.</p>
          </div>
          <div className="stack" style={{ gap: 'var(--s8)' }}>
            <div>
              <h3 className="label" style={{ marginBottom: 10 }}>Education</h3>
              <dl className="facts">
                <div><dt>{PROFILE.education.status}</dt><dd>{PROFILE.education.title}, {PROFILE.education.place}</dd></div>
              </dl>
            </div>
            <div>
              <h3 className="label" style={{ marginBottom: 10 }}>Certificates and training</h3>
              <dl className="facts">
                {PROFILE.training.map((t) => (
                  <div key={t.title}><dt>{t.status}</dt><dd>{t.title} <span className="meta">· {t.issuer}</span></dd></div>
                ))}
              </dl>
            </div>
            <div>
              <h3 className="label" style={{ marginBottom: 10 }}>Certificate images</h3>
              <ul className="certs">
                {PROFILE.training.filter((t) => t.img).map((t) => (
                  <li key={t.title}>
                    <a href={asset(`media/certs/${t.img}.webp`)} target="_blank" rel="noopener">
                      <img src={asset(`media/certs/${t.img}.webp`)} alt={`Certificate: ${t.title}, ${t.issuer}, ${t.status}`} loading="lazy" width={300} height={204} />
                      <span>{t.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="label" style={{ marginBottom: 10 }}>Competitions</h3>
              <dl className="facts">
                {PROFILE.recognition.map((r) => (
                  <div key={r.title}><dt>{r.status}</dt><dd>{r.title}{r.note && <span className="meta"> · {r.note}</span>}</dd></div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap row" style={{ justifyContent: 'space-between' }}>
          <p className="h3">See the work behind these skills.</p>
          <div className="row">
            <Link to="/work" className="btn btn-primary">Browse work</Link>
            <ExternalLink href={PROFILE.github} className="btn btn-secondary"><Icon name="github" /> GitHub</ExternalLink>
          </div>
        </div>
      </section>
    </>
  );
}
