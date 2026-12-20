import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CATALOGUE, DEMO_TODAY, SCENARIOS } from '../lib/fixtures';
import { GROUP_LABEL, runMatch, type Group, type MatchResult, type StudentInput } from '../lib/matchmaker';
import { ExternalLink } from '../components/ui';

type Form = { name: string; country: string; level: StudentInput['level']; degree: string; cgpa: string; scale: StudentInput['scale']; englishKind: StudentInput['englishKind']; englishScore: string };

const toForm = (s: StudentInput): Form => ({ ...s, cgpa: s.cgpa === null ? '' : String(s.cgpa), englishScore: s.englishScore === null ? '' : String(s.englishScore) });
const toInput = (f: Form): StudentInput => ({
  ...f,
  cgpa: f.cgpa.trim() === '' ? null : Number(f.cgpa),
  englishScore: f.englishKind !== 'IELTS' || f.englishScore.trim() === '' ? (f.englishKind === 'IELTS' ? NaN : null) : Number(f.englishScore),
});
const ORDER: Group[] = ['ready', 'direct', 'related', 'check', 'closed'];

export default function MatchMakerLab() {
  const [form, setForm] = useState<Form>(toForm(SCENARIOS[0].student));
  const [scenario, setScenario] = useState(SCENARIOS[0].id);
  const [today, setToday] = useState(DEMO_TODAY);
  const [focus, setFocus] = useState<string | null>(null);

  const report = useMemo(() => runMatch(toInput(form), CATALOGUE, today), [form, today]);
  const chosen: MatchResult | undefined = report.results.find((r) => r.programme.id === focus) ?? report.results[0];
  const upd = (k: keyof Form) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setScenario('');
  };
  const load = (id: string) => {
    const s = SCENARIOS.find((x) => x.id === id)!;
    setForm(toForm(s.student));
    setScenario(id);
    setFocus(null);
  };
  const err = report.errors;

  return (
    <>
      <section className="section" style={{ paddingBottom: 'var(--s7)' }}>
        <div className="wrap stack">
          <nav aria-label="Breadcrumb" className="meta"><Link to="/lab">Proof Lab</Link> / Match Maker</nav>
          <h1 className="h1">Match Maker</h1>
          <p className="lede">Find which programmes fit a student, and why. Edit the profile; the shortlist recalculates as you type.</p>
          <p className="notice">
            <strong>Illustrative simulation — not production output.</strong> It re-implements the rule chain and weights published in the{' '}
            <ExternalLink href="https://github.com/awaisiqbal-dev/processing-portal/blob/main/MATCHMAKER.md">Processing Portal documentation</ExternalLink> on a synthetic catalogue of invented universities. No admission is implied or guaranteed.
          </p>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 'var(--section)' }}>
        <div className="lab">
          {/* ---------- input ---------- */}
          <form className="panel" onSubmit={(e) => e.preventDefault()} aria-labelledby="in-h" noValidate>
            <h2 id="in-h">
              Student profile <span className="chip">Sample data</span>
            </h2>
            <div className="field" style={{ marginBottom: 16 }}>
              <label htmlFor="scenario">Load scenario</label>
              <select id="scenario" className="select" value={scenario} onChange={(e) => e.target.value && load(e.target.value)}>
                <option value="">Custom profile</option>
                {SCENARIOS.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
              {scenario && <span className="hint">{SCENARIOS.find((s) => s.id === scenario)?.description}</span>}
            </div>
            <div className="fields">
              <div className="field full">
                <label htmlFor="mm-name">Name</label>
                <input id="mm-name" className="input" value={form.name} onChange={upd('name')} autoComplete="off" />
              </div>
              <div className="field">
                <label htmlFor="mm-country">Country</label>
                <select id="mm-country" className="select" value={form.country} onChange={upd('country')}>
                  <option>Italy</option>
                  <option>France</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="mm-level">Level sought</label>
                <select id="mm-level" className="select" value={form.level} onChange={upd('level')}>
                  <option value="MS">Master’s</option>
                  <option value="BS">Bachelor’s</option>
                </select>
              </div>
              <div className="field full">
                <label htmlFor="mm-degree">Last degree</label>
                <input id="mm-degree" className="input" value={form.degree} onChange={upd('degree')} aria-invalid={!!err.degree} aria-describedby={err.degree ? 'e-degree' : undefined} />
                {err.degree && <span id="e-degree" className="err">{err.degree}</span>}
              </div>
              <div className="field">
                <label htmlFor="mm-cgpa">CGPA / grade</label>
                <input id="mm-cgpa" className="input" inputMode="decimal" value={form.cgpa} onChange={upd('cgpa')} placeholder="leave empty if unknown" aria-invalid={!!err.cgpa} aria-describedby={err.cgpa ? 'e-cgpa' : 'h-cgpa'} />
                {err.cgpa ? <span id="e-cgpa" className="err">{err.cgpa}</span> : <span id="h-cgpa" className="hint">Empty = missing</span>}
              </div>
              <div className="field">
                <label htmlFor="mm-scale">Scale</label>
                <select id="mm-scale" className="select" value={form.scale} onChange={upd('scale')}>
                  <option value="4">out of 4.0</option>
                  <option value="100">percentage</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="mm-eng">English proof</label>
                <select id="mm-eng" className="select" value={form.englishKind} onChange={upd('englishKind')}>
                  <option value="IELTS">IELTS</option>
                  <option value="MOI">MOI letter</option>
                  <option value="NONE">None yet</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="mm-score">IELTS band</label>
                <input id="mm-score" className="input" inputMode="decimal" value={form.englishScore} onChange={upd('englishScore')} disabled={form.englishKind !== 'IELTS'} aria-invalid={!!err.englishScore} aria-describedby={err.englishScore ? 'e-score' : undefined} />
                {err.englishScore && <span id="e-score" className="err">{err.englishScore}</span>}
              </div>
              <div className="field full">
                <label htmlFor="mm-today">Demo date</label>
                <input id="mm-today" className="input" type="date" value={today} onChange={(e) => e.target.value && setToday(e.target.value)} />
                <span className="hint">Decides which admission windows are open.</span>
              </div>
            </div>
            <div className="row" style={{ marginTop: 18 }}>
              <button type="button" className="btn btn-quiet" onClick={() => { load(SCENARIOS[0].id); setToday(DEMO_TODAY); }}>Reset example</button>
            </div>
          </form>

          {/* ---------- evaluation ---------- */}
          <section className="panel" aria-labelledby="ev-h">
            <h2 id="ev-h">Evaluation trace</h2>
            {!report.valid ? (
              <p className="notice">Fix the highlighted fields to run the match. Your inputs are kept.</p>
            ) : !chosen ? (
              <p style={{ color: 'var(--paper-muted)' }}>Nothing to trace: no programme passed the rule chain. See why each one was removed in the results panel.</p>
            ) : (
              <div className="stack">
                <div>
                  <p className="meta">{chosen.programme.university}</p>
                  <p className="h3">{chosen.programme.name}</p>
                </div>
                <ol className="checks" aria-label="Rule chain results">
                  {chosen.checks.map((c) => (
                    <li key={c.what}>
                      <span className={`st ${c.state}`}>{c.state === 'pass' ? 'Pass' : c.state === 'review' ? 'Check' : 'Fail'}</span>
                      <span><strong>{c.what}.</strong> {c.note}</span>
                    </li>
                  ))}
                </ol>
                <div>
                  <p className="label" style={{ marginBottom: 10 }}>Fit = {chosen.fit} / 100</p>
                  <div className="bk">
                    {chosen.breakdown.map((b) => (
                      <div key={b.label} style={{ display: 'contents' }}>
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{b.label}</span></div>
                          <div className="bar" aria-hidden="true"><i className={b.points ? 'on' : ''} style={{ width: `${(b.points / b.max) * 100}%` }} /></div>
                        </div>
                        <span style={{ textAlign: 'right' }}>{b.points}/{b.max}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <details>
                  <summary style={{ cursor: 'pointer', minHeight: 36 }}>Rule definitions</summary>
                  <ul className="bullets meta" style={{ marginTop: 10 }}>
                    <li>Order: same country → same level → subject (direct or related) → CGPA → English → open window and apply link.</li>
                    <li>A requirement clearly missed removes the programme. Anything unclear stays visible as “Check”.</li>
                    <li>Grades are never converted between the 4.0 scale and percentages.</li>
                    <li>Ready = every check passes, window open, apply link present, public university.</li>
                    <li>Ties are ordered by university, then programme name.</li>
                  </ul>
                </details>
              </div>
            )}
          </section>

          {/* ---------- output ---------- */}
          <section className="panel" aria-labelledby="out-h">
            <h2 id="out-h">Shortlist</h2>
            <p className="meta" role="status" aria-live="polite" style={{ marginBottom: 12 }}>
              {report.valid ? `${report.results.length} of ${CATALOGUE.length} programmes kept · ${report.excluded.length} removed` : 'Waiting for valid input'}
            </p>
            {report.valid && report.results.length === 0 && (
              <p className="notice" style={{ marginBottom: 12 }}>No match. Try a related degree, another country or a different level.</p>
            )}
            {ORDER.map((g) =>
              report.groups[g].length ? (
                <div key={g} style={{ marginBottom: 14 }}>
                  <p className="label" style={{ marginBottom: 6 }}>{GROUP_LABEL[g]}</p>
                  {report.groups[g].map((r) => (
                    <div key={r.programme.id} className="result">
                      <button type="button" onClick={() => setFocus(r.programme.id)} aria-pressed={chosen?.programme.id === r.programme.id} className="res-btn">
                        <span className="top">
                          <span>
                            <span style={{ display: 'block', fontWeight: 600 }}>{r.programme.name}</span>
                            <span className="meta">{r.programme.university}</span>
                          </span>
                          <span className={`fit ${r.fit >= 85 ? 'hi' : ''}`}>{r.fit}%</span>
                        </span>
                        <span className="meta" style={{ display: 'block', marginTop: 4 }}>
                          {r.checks.filter((c) => c.state !== 'pass').map((c) => c.what).join(', ') ? `To check: ${r.checks.filter((c) => c.state !== 'pass').map((c) => c.what).join(', ')}` : 'All checks pass'}
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
              ) : null,
            )}
            {report.valid && report.excluded.length > 0 && (
              <details>
                <summary style={{ cursor: 'pointer', minHeight: 36 }}>Removed programmes ({report.excluded.length})</summary>
                <ul className="bullets meta" style={{ marginTop: 10 }}>
                  {report.excluded.map((x) => (
                    <li key={x.programme.id}><strong>{x.programme.name}</strong>, {x.programme.university}: {x.reason}</li>
                  ))}
                </ul>
              </details>
            )}
          </section>
        </div>
        <p className="meta" style={{ marginTop: 24 }}>
          Logic lives in <span className="mono">src/lib/matchmaker.ts</span> and is covered by unit tests for six stored scenarios. <Link to="/work/processing-portal-match-maker">Read the case file</Link>.
        </p>
      </section>
    </>
  );
}
