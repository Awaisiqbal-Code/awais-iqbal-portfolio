import { useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { ask, CORPUS_VERSION, type Answer } from '../lib/search';
import { Icon } from '../components/ui';

const SUGGESTED = [
  'What did Awais build?',
  'How does Match Maker work?',
  'Which projects demonstrate full-stack development?',
  'What evidence is available?',
  'How can I contact Awais?',
];

type Turn = { q: string; a: Answer };

export default function Ask() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState('');
  const input = useRef<HTMLTextAreaElement>(null);

  const send = (q: string) => {
    const query = q.trim();
    if (!query) return;
    setTurns((t) => [...t, { q: query, a: ask(query) }]);
    setText('');
    input.current?.focus();
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send(text);
    }
  };

  return (
    <>
      <section className="section" style={{ paddingBottom: 'var(--s8)' }}>
        <div className="wrap stack">
          <p className="label">Ask</p>
          <h1 className="h1">Ask about Awais’s work</h1>
          <p className="notice acid">
            <strong>Instant answers from the case files.</strong> Answers come straight from the portfolio’s own text, with links to the source, and run entirely in your browser: no AI model, nothing sent, nothing stored. It is not Awais; for anything else, email him.
          </p>
        </div>
      </section>
      <section className="wrap" style={{ paddingBottom: 'var(--section)' }}>
        <div className="ask">
          <aside className="stack">
            <p className="label">Suggested questions</p>
            <div className="suggest">
              {SUGGESTED.map((s) => (
                <button key={s} type="button" onClick={() => send(s)}>{s}</button>
              ))}
            </div>
            <p className="label" style={{ marginTop: 'var(--s7)' }}>Shortcuts</p>
            <div className="row">
              <Link to="/recruiter" className="btn btn-quiet">Recruiter view</Link>
              <Link to="/contact" className="btn btn-quiet">Contact</Link>
            </div>
          </aside>
          <div className="panel" style={{ display: 'grid', gap: 'var(--s6)' }}>
            <div className="convo" aria-live="polite" aria-relevant="additions">
              {turns.length === 0 && <p className="meta">Ask a question or pick a suggestion. Answers come only from this site’s content (corpus {CORPUS_VERSION}).</p>}
              {turns.map((t, i) => (
                <div key={i} style={{ display: 'grid', gap: 10 }}>
                  <p className="msg user"><span className="sr-only">You asked: </span>{t.q}</p>
                  <div className={`msg bot ${t.a.kind === 'refusal' ? 'refusal' : ''}`}>
                    <p><span className="sr-only">Answer: </span>{t.a.text}</p>
                    {t.a.sources.length > 0 && (
                      <div className="tags" style={{ marginTop: 10 }} aria-label="Sources">
                        {t.a.sources.map((s) => (
                          <Link key={s.id} to={s.href} className="chip acid" style={{ textDecoration: 'none' }}>Source: {s.title}</Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <form className="composer" onSubmit={(e) => { e.preventDefault(); send(text); }}>
              <div className="field">
                <label htmlFor="ask-input" className="sr-only">Your question</label>
                <textarea id="ask-input" ref={input} className="textarea" style={{ minHeight: 52 }} rows={2} maxLength={500} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKey} placeholder="Ask about a project, skill or evidence" aria-describedby="ask-hint" />
                <span id="ask-hint" className="hint">Enter to send · Shift+Enter for a new line · {500 - text.length} characters left</span>
              </div>
              <div className="row" style={{ alignSelf: 'start' }}>
                <button type="submit" className="btn btn-primary" disabled={!text.trim()}>Send <Icon name="arrow-r" /></button>
              </div>
            </form>
            {turns.length > 0 && (
              <button type="button" className="btn btn-quiet" style={{ justifySelf: 'start' }} onClick={() => setTurns([])}>Clear conversation</button>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
