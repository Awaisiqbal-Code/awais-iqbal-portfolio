import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CATALOGUE, DEMO_TODAY } from '../../lib/fixtures';
import { evaluate, type StudentInput } from '../../lib/matchmaker';
import { Icon } from '../ui';

const BASE: StudentInput = { name: 'Sara (sample)', country: 'Italy', level: 'MS', degree: 'BS Computer Science', cgpa: 3.4, scale: '4', englishKind: 'IELTS', englishScore: 7 };
const ITALY_MS = CATALOGUE.filter((p) => p.country === 'Italy' && p.level === 'MS');

/** A small, live slice of the Match Maker: drag the CGPA and every row re-evaluates. */
export function MatchCard() {
  const [cgpa, setCgpa] = useState(3.4);
  const rows = useMemo(
    () =>
      ITALY_MS.map((p) => {
        const r = evaluate({ ...BASE, cgpa }, p, DEMO_TODAY);
        if ('reason' in r) {
          const short = /CGPA/.test(r.reason) ? `Needs ${r.reason.match(/minimum ([\d.]+)/)?.[1] ?? 'higher'}` : /subject|Unrelated/i.test(r.reason) ? 'Other subject' : 'Removed';
          return { p, status: short, kind: 'out' as const, fit: 0 };
        }
        if (r.group === 'closed') return { p, status: 'Closed', kind: 'closed' as const, fit: r.fit };
        if (r.group === 'check') return { p, status: 'Check CGPA', kind: 'check' as const, fit: r.fit };
        return { p, status: `${r.fit}% fit`, kind: 'in' as const, fit: r.fit };
      }).sort((a, b) => b.fit - a.fit),
    [cgpa],
  );
  const open = rows.filter((r) => r.kind === 'in').length;
  const check = rows.filter((r) => r.kind === 'check').length;
  const pct = ((cgpa - 2.4) / 1.6) * 100;

  return (
    <div className="mcard-wrap">
      <div className="mcard">
        <div className="mcard-head">
          <span>Match Maker</span>
          <span className="label" style={{ color: 'var(--acid)', fontSize: 11 }}>Live sample · synthetic data</span>
        </div>
        <p className="mcard-q">Which programmes fit Sara?</p>
        <p className="meta">Computer Science graduate · IELTS 7.0 · Master’s in Italy</p>
        <div className="field" style={{ marginTop: 18 }}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <label htmlFor="mc-cgpa" style={{ fontWeight: 500 }}>Change her CGPA</label>
            <output htmlFor="mc-cgpa" className="mcard-val">{cgpa.toFixed(1)} / 4.0</output>
          </div>
          <input id="mc-cgpa" className="range" type="range" min={2.4} max={4} step={0.1} value={cgpa} onChange={(e) => setCgpa(Number(e.target.value))} style={{ ['--p' as string]: `${pct}%` }} />
        </div>
        <div className="mcard-funnel" aria-live="polite">
          <span>{ITALY_MS.length} programmes</span><i /><span>{check ? `${check} to check` : 'rules applied'}</span><i /><span className="acid">{open} open match{open === 1 ? '' : 'es'}</span>
        </div>
        <ul className="mcard-list">
          {rows.map((r) => (
            <li key={r.p.id} className={r.kind}>
              <span>{r.p.name.replace(/^MSc /, '')}</span>
              <b>{r.status}</b>
              <i style={{ width: `${r.fit}%` }} aria-hidden="true" />
            </li>
          ))}
        </ul>
        <div className="row" style={{ marginTop: 18 }}>
          <Link to="/lab/match-maker" className="btn btn-primary" style={{ minHeight: 42, padding: '10px 16px' }}><Icon name="play" /> Open the full lab</Link>
          <Link to="/work/processing-portal-match-maker" className="btn btn-quiet">How scoring works</Link>
        </div>
      </div>
      <div className="pedestal" aria-hidden="true"><i /><i /></div>
    </div>
  );
}
