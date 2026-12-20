import { Link } from 'react-router-dom';
import { Icon } from '../components/ui';

const LIVE = [
  { to: '/lab/match-maker', title: 'Match Maker', from: 'Processing Portal', text: 'Edit a sample student and watch an explainable rule chain rank synthetic programmes by fit, with a reason for every decision.' },
  { to: '/lab/chat-audit', title: 'Chat audit metrics', from: 'CSR', text: 'Edit a synthetic counsellor conversation; response pairs, reply state and lead tier recalculate from the documented rules.' },
];
const CASE_ONLY = [
  { slug: 'readersh', title: 'ReaderSH requirement reader', why: 'Needs live university pages and an AI key; shown as a case study.' },
  { slug: 'claritytrack', title: 'ClarityTrack', why: 'Activity tracking is sensitive; no synthetic sandbox yet.' },
  { slug: 'atms', title: 'ATMS attendance', why: 'Depends on approved Wi-Fi networks and a mobile app.' },
  { slug: 'ai-resume-analyzer', title: 'AI Resume Analyzer', why: 'The trained model is not run in the browser, and no CV uploads are taken here.' },
];

export default function Lab() {
  return (
    <>
      <section className="section">
        <div className="wrap stack">
          <p className="label">Proof Lab</p>
          <h1 className="h1">Working logic, on synthetic data</h1>
          <p className="lede">Each demo re-implements rules documented in a public repository and runs entirely in your browser. Nothing is sent anywhere and nothing touches a production system.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2 className="h2" style={{ marginBottom: 'var(--s7)' }}>Runnable demos</h2>
          <div className="atlas-map">
            {LIVE.map((d) => (
              <div key={d.to} className="domain stack">
                <p className="label">From {d.from}</p>
                <h3 className="h3">{d.title}</h3>
                <p style={{ color: 'var(--paper-muted)' }}>{d.text}</p>
                <Link to={d.to} className="btn btn-primary" style={{ width: 'fit-content' }}><Icon name="play" /> Open demo</Link>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <h2 className="h2" style={{ marginBottom: 'var(--s7)' }}>Case study only</h2>
          <ul className="plist">
            {CASE_ONLY.map((c) => (
              <li key={c.slug}>
                <Link to={`/work/${c.slug}`} className="prow two">
                  <span className="t">{c.title}</span>
                  <span className="d">{c.why}</span>
                  <span className="arrow" aria-hidden="true"><Icon name="arrow-r" /></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
