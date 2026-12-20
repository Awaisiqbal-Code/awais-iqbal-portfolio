import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { average, extractCgpa, formatDuration, replyState, responsePairs, SAMPLE_CHAT, tierFromCgpa, type Message } from '../lib/chataudit';
import { ExternalLink } from '../components/ui';

let uid = 0;
type Row = Message & { key: number };
const withKeys = (ms: Message[]): Row[] => ms.map((m) => ({ ...m, key: ++uid }));

export default function ChatAuditLab() {
  const [rows, setRows] = useState<Row[]>(() => withKeys(SAMPLE_CHAT));
  const pairs = useMemo(() => responsePairs(rows), [rows]);
  const state = useMemo(() => replyState(rows), [rows]);
  const cgpa = useMemo(() => extractCgpa(rows), [rows]);
  const avg = average(pairs.pairs);

  const update = (key: number, patch: Partial<Message>) => setRows((r) => r.map((x) => (x.key === key ? { ...x, ...patch } : x)));
  const add = (dir: Message['dir']) => {
    const last = rows[rows.length - 1]?.at ?? '2026-11-18T10:00';
    const d = new Date(Date.parse(`${last}:00Z`) + 5 * 60000);
    const at = Number.isNaN(d.getTime()) ? '2026-11-18T10:00' : d.toISOString().slice(0, 16);
    setRows((r) => [...r, { key: ++uid, at, dir, text: dir === 'in' ? 'Any update?' : 'Yes, sharing it now.' }]);
  };

  return (
    <>
      <section className="section" style={{ paddingBottom: 'var(--s7)' }}>
        <div className="wrap stack">
          <nav aria-label="Breadcrumb" className="meta"><Link to="/lab">Proof Lab</Link> / Chat audit</nav>
          <h1 className="h1">Chat audit metrics</h1>
          <p className="lede">Edit a synthetic counsellor conversation and see how response time, reply state and lead tier are calculated.</p>
          <p className="notice">
            <strong>Illustrative simulation on synthetic messages.</strong> Rules follow the CSR project’s published{' '}
            <ExternalLink href="https://github.com/awaisiqbal-dev/csr/blob/main/AUDIT_METRICS_CRITERIA_2026-11-18.md">metrics criteria</ExternalLink>. No real chats are used or stored.
          </p>
        </div>
      </section>
      <section className="wrap" style={{ paddingBottom: 'var(--section)' }}>
        <div className="split" style={{ alignItems: 'start' }}>
          <div className="panel">
            <h2 className="h3" style={{ marginBottom: 14 }}>Results</h2>
            <dl className="facts" aria-live="polite">
              <div><dt>Response pairs</dt><dd>{pairs.pairs.length ? pairs.pairs.map((p) => formatDuration(p.seconds)).join(', ') : 'None'}</dd></div>
              <div><dt>Average response</dt><dd><strong>{formatDuration(avg)}</strong>{pairs.pairs.length ? ` across ${pairs.pairs.length} pair${pairs.pairs.length > 1 ? 's' : ''}` : ''}</dd></div>
              <div><dt>Excluded</dt><dd>{pairs.invalid} invalid pair(s), {rows.length - rows.filter((r) => !Number.isNaN(Date.parse(`${r.at}:00Z`))).length} undated message(s)</dd></div>
              <div><dt>Reply state</dt><dd>{state}</dd></div>
              <div><dt>Lead tier</dt><dd>{cgpa !== null ? `${tierFromCgpa(cgpa)} (CGPA ${cgpa} stated by the customer)` : 'No CGPA stated — the engagement point model would apply'}</dd></div>
            </dl>
            <ul className="bullets meta" style={{ marginTop: 18 }}>
              <li>Consecutive customer messages form one turn; the first reply after it closes the pair.</li>
              <li>Average is N/A, never 0, when nothing was answered.</li>
              <li>CGPA bands: 3.7+ Very Hot · 3.1–3.69 Hot · 2.6–3.09 Average · below 2.6 Cold. Values above 4.0 are rejected.</li>
            </ul>
          </div>
          <div className="panel">
            <h2 className="h3" style={{ marginBottom: 14 }}>Conversation <span className="chip">Synthetic</span></h2>
            <ol style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 12 }}>
              {rows.map((m, i) => (
                <li key={m.key} className="panel-quiet" style={{ display: 'grid', gap: 8 }}>
                  <div className="fields">
                    <div className="field">
                      <label htmlFor={`at-${m.key}`}>Time {i + 1}</label>
                      <input id={`at-${m.key}`} className="input" type="datetime-local" value={m.at} onChange={(e) => update(m.key, { at: e.target.value })} />
                    </div>
                    <div className="field">
                      <label htmlFor={`dir-${m.key}`}>From</label>
                      <select id={`dir-${m.key}`} className="select" value={m.dir} onChange={(e) => update(m.key, { dir: e.target.value as Message['dir'] })}>
                        <option value="in">Customer</option>
                        <option value="out">Counsellor</option>
                      </select>
                    </div>
                    <div className="field full">
                      <label htmlFor={`tx-${m.key}`}>Message</label>
                      <input id={`tx-${m.key}`} className="input" value={m.text} onChange={(e) => update(m.key, { text: e.target.value })} />
                    </div>
                  </div>
                  <button type="button" className="btn btn-quiet" style={{ justifySelf: 'start', minHeight: 36, padding: '6px 12px' }} onClick={() => setRows((r) => r.filter((x) => x.key !== m.key))}>
                    Remove message {i + 1}
                  </button>
                </li>
              ))}
            </ol>
            <div className="row" style={{ marginTop: 16 }}>
              <button type="button" className="btn btn-quiet" onClick={() => add('in')}>Add customer message</button>
              <button type="button" className="btn btn-quiet" onClick={() => add('out')}>Add counsellor reply</button>
              <button type="button" className="btn btn-quiet" onClick={() => setRows(withKeys(SAMPLE_CHAT))}>Reset</button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
