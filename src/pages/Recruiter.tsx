import { Link } from 'react-router-dom';
import { pitchFor } from '../content/pitches';
import { PROFILE } from '../content/profile';
import { METRICS, VERIFICATION_LABEL } from '../content/evidence';
import { CopyEmail, ExternalLink, Icon, resumeHref } from '../components/ui';

const MATRIX: Array<{ cap: string; proof: string; slug: string }> = [
  { cap: 'Explainable decision logic', proof: 'Match Maker rule chain with per-check reasons and fit weights', slug: 'processing-portal-match-maker' },
  { cap: 'Production web application', proof: 'Role-based PHP portal with migrations, backups and audit history in daily use', slug: 'processing-portal-match-maker' },
  { cap: 'LLM integration with fallbacks', proof: 'Gemini/OpenAI criteria extraction with a regex fallback', slug: 'readersh' },
  { cap: 'Deterministic analytics', proof: 'Response-pair and reply-state metrics with documented thresholds and tests', slug: 'csr' },
  { cap: 'Full-stack TypeScript', proof: 'Multi-tenant Next.js SaaS with approvals and reports', slug: 'claritytrack' },
  { cap: 'Mobile + real-time back end', proof: 'Flutter app, ASP.NET Core API and SignalR dashboard', slug: 'atms' },
  { cap: 'Classical ML / NLP', proof: 'TF-IDF and scikit-learn résumé scoring in Streamlit', slug: 'ai-resume-analyzer' },
  { cap: 'Client delivery', proof: 'Business websites built and deployed for clients', slug: 'creativeroots' },
];

export default function Recruiter() {
  return (
    <>
      <section className="section">
        <div className="wrap cta-band">
          <div className="stack">
            <p className="label">Recruiter view</p>
            <h1 className="h1">{PROFILE.name}, {PROFILE.title}</h1>
            <p className="lede">Team Lead at an edtech company (promoted from Agentic AI intern). Builds working software for real operations: matching, document workflows, audit metrics and AI-assisted extraction. Based in {PROFILE.location}.</p>
          </div>
          <div className="stack no-print">
            <div className="row">
              <a className="btn btn-primary" href={resumeHref(PROFILE.resume)} target="_blank" rel="noopener"><Icon name="file" /> View résumé <span className="sr-only">(PDF, opens in a new tab)</span></a>
              <a className="btn btn-secondary" href={resumeHref(PROFILE.resumeDocx)} download><Icon name="file" /> Résumé for job portals (.docx)</a>
              <Link className="btn btn-secondary" to="/contact"><Icon name="mail" /> Contact</Link>
            </div>
            <p className="meta">ATS-friendly résumé: one column, standard headings, real text (no tables, images or header/footer content), in PDF and Word.</p>
            <div className="row">
              <ExternalLink className="btn btn-quiet" href={PROFILE.github}><Icon name="github" /> GitHub</ExternalLink>
              <ExternalLink className="btn btn-quiet" href={PROFILE.linkedin}><Icon name="linkedin" /> LinkedIn</ExternalLink>
              <button type="button" className="btn btn-quiet" onClick={() => { try { window.print(); } catch { /* blocked in some frames */ } }}>Print this page</button>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="interest">
        <div className="wrap split">
          <h2 id="interest" className="h2">Looking for</h2>
          <div>
            <ul className="bullets">{PROFILE.interests.map((i) => <li key={i}>{i}</li>)}</ul>
            <p className="meta" style={{ marginTop: 14 }}>Source: {PROFILE.interestsSource}. Education: {PROFILE.education.title}, {PROFILE.education.place} ({PROFILE.education.status.toLowerCase()}).</p>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="matrix">
        <div className="wrap">
          <h2 id="matrix" className="h2" style={{ marginBottom: 'var(--s7)' }}>What I can demonstrate</h2>
          <div className="scroll">
            <table className="data">
              <thead><tr><th scope="col">Capability</th><th scope="col">Evidence</th><th scope="col">Case file · pitch</th></tr></thead>
              <tbody>
                {MATRIX.map((r) => (
                  <tr key={r.cap}>
                    <th scope="row" style={{ color: 'var(--paper)', fontWeight: 600 }}>{r.cap}</th>
                    <td>{r.proof}</td>
                    <td style={{ whiteSpace: 'nowrap' }}><Link to={`/work/${r.slug}`}>Open</Link>{pitchFor(r.slug) && <> · <Link to={`/work/${r.slug}/pitch`}>Pitch<span className="sr-only"> for {pitchFor(r.slug)!.title}</span></Link></>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section" id="evidence" aria-labelledby="ev">
        <div className="wrap">
          <h2 id="ev" className="h2" style={{ marginBottom: 'var(--s4)' }}>Evidence register</h2>
          <p className="lede" style={{ marginBottom: 'var(--s7)' }}>Every number on this site, with its scope, period and source.</p>
          <div className="scroll">
            <table className="data">
              <thead><tr><th scope="col">Figure</th><th scope="col">Scope</th><th scope="col">Period</th><th scope="col">Source</th></tr></thead>
              <tbody>
                {METRICS.map((m) => (
                  <tr key={m.id}>
                    <th scope="row" style={{ color: 'var(--paper)' }}><span style={{ fontFamily: 'var(--serif)', fontSize: 20 }}>{m.value}</span> {m.label}</th>
                    <td>{m.scope}</td>
                    <td>{m.period}</td>
                    <td>{m.source} <span className={`verif ${m.verification === 'owner-reported' ? 'owner' : ''}`}>{VERIFICATION_LABEL[m.verification]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap cta-band">
          <div className="stack">
            <h2 className="h2">Get in touch</h2>
            <p className="mono" style={{ fontSize: 18 }}>{PROFILE.email}</p>
          </div>
          <div className="row"><a className="btn btn-primary" href={`mailto:${PROFILE.email}`}><Icon name="mail" /> Email Awais</a><CopyEmail email={PROFILE.email} /></div>
        </div>
      </section>
    </>
  );
}
