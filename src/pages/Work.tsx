import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { GROUPS, PROJECTS } from '../content/projects';
import type { Group } from '../content/types';
import { ProjectList } from '../components/ProjectList';
import { Icon } from '../components/ui';

const TECH = ['Python', 'PHP 8', 'TypeScript', 'FastAPI', 'PostgreSQL', 'Next.js', 'Flutter', 'React'];
const hasTech = (stack: string[], t: string) => stack.some((s) => s.toLowerCase().includes(t.toLowerCase().replace(' 8', '')));

export default function Work() {
  const [live, setParams] = useSearchParams();
  // pages are prerendered without a query string, so filters from the URL apply after hydration
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const params = hydrated ? live : new URLSearchParams();
  const q = params.get('q') ?? '';
  const group = (params.get('group') ?? '') as Group | '';
  const tech = params.get('tech') ?? '';
  const demo = params.get('demo') === '1';
  const view = params.get('view') === 'list' ? 'list' : 'atlas';
  const sel = params.get('p') ?? '';

  const set = (k: string, v: string | null) => {
    const n = new URLSearchParams(params);
    if (v) n.set(k, v);
    else n.delete(k);
    setParams(n, { replace: true, preventScrollReset: true });
  };

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return PROJECTS.filter(
      (p) =>
        (!group || p.group === group) &&
        (!tech || hasTech(p.stack, tech)) &&
        (!demo || !!p.demo) &&
        (!needle || `${p.title} ${p.short} ${p.problem} ${p.stack.join(' ')}`.toLowerCase().includes(needle)),
    );
  }, [q, group, tech, demo]);
  const active = !!(q || group || tech || demo);
  const selected = PROJECTS.find((p) => p.slug === sel && filtered.includes(p));

  return (
    <>
      <section className="section" style={{ paddingBottom: 'var(--s8)' }}>
        <div className="wrap stack">
          <p className="label">Work</p>
          <h1 className="h1">System Atlas</h1>
          <p className="lede">Eight projects mapped by purpose. Groups describe what kind of problem each one solves; they are not live connections between systems.</p>
        </div>
      </section>

      <section className="wrap" aria-label="Filters">
        <div className="panel-quiet" style={{ display: 'grid', gap: 16 }}>
          <div className="fields filter-fields">
            <div className="field">
              <label htmlFor="q">Search projects</label>
              <input id="q" className="input" type="search" value={q} placeholder="e.g. matching, attendance, FastAPI" onChange={(e) => set('q', e.target.value || null)} />
            </div>
            <div className="field">
              <label htmlFor="tech">Technology</label>
              <select id="tech" className="select" value={tech} onChange={(e) => set('tech', e.target.value || null)}>
                <option value="">Any</option>
                {TECH.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div className="seg" role="group" aria-label="Domain">
              <button type="button" aria-pressed={!group} onClick={() => set('group', null)}>All</button>
              {(Object.keys(GROUPS) as Group[]).map((g) => (
                <button key={g} type="button" aria-pressed={group === g} onClick={() => set('group', group === g ? null : g)}>
                  {GROUPS[g].label}
                </button>
              ))}
              <button type="button" aria-pressed={demo} onClick={() => set('demo', demo ? null : '1')}>Has demo</button>
            </div>
            <div className="seg" role="group" aria-label="View">
              <button type="button" aria-pressed={view === 'atlas'} onClick={() => set('view', null)}><Icon name="layers" /> Atlas</button>
              <button type="button" aria-pressed={view === 'list'} onClick={() => set('view', 'list')}><Icon name="list" /> List</button>
            </div>
          </div>
          <p className="meta" role="status">
            {filtered.length} of {PROJECTS.length} projects
            {active && (
              <>
                {' · '}
                <button type="button" className="btn btn-quiet" style={{ minHeight: 32, padding: '4px 10px', marginLeft: 6 }} onClick={() => setParams(new URLSearchParams(view === 'list' ? { view: 'list' } : {}), { replace: true })}>
                  Clear filters
                </button>
              </>
            )}
          </p>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 'var(--s8)' }} aria-label="Projects">
        <div className="wrap">
          {filtered.length === 0 ? (
            <div className="panel" style={{ textAlign: 'center' }}>
              <p className="h3">No projects match these filters.</p>
              <button type="button" className="btn btn-secondary" style={{ marginTop: 16 }} onClick={() => setParams(new URLSearchParams(), { replace: true })}>Reset filters</button>
            </div>
          ) : view === 'list' ? (
            <ProjectList projects={filtered} />
          ) : (
            <div className="split work-split">
              <div className="atlas-map">
                {(Object.keys(GROUPS) as Group[]).map((g) => {
                  const items = filtered.filter((p) => p.group === g);
                  if (!items.length) return null;
                  return (
                    <div key={g} className="domain">
                      <h2 className="h3">{GROUPS[g].label}</h2>
                      <p className="meta">{GROUPS[g].blurb}</p>
                      <ul>
                        {items.map((p) => (
                          <li key={p.slug}>
                            <button type="button" className="node" aria-pressed={sel === p.slug} aria-controls="work-panel" onClick={() => set('p', sel === p.slug ? null : p.slug)}>
                              <i aria-hidden="true" />
                              <span>{p.title}</span>
                              {p.demo && <span className="chip acid" style={{ marginLeft: 'auto', padding: '2px 8px' }}>demo</span>}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
              <aside id="work-panel" className="layer-panel" aria-live="polite" >
                {selected ? (
                  <>
                    <p className="label">{GROUPS[selected.group].label}</p>
                    <h3 style={{ marginTop: 8 }}>{selected.title}</h3>
                    <p style={{ marginTop: 10, color: 'var(--paper-muted)' }}>{selected.short}</p>
                    <p className="meta" style={{ marginTop: 10 }}>{selected.status}</p>
                    <div className="row" style={{ marginTop: 18 }}>
                      <Link className="btn btn-primary" to={`/work/${selected.slug}`}>View case file</Link>
                      {selected.demo && <Link className="btn btn-secondary" to={`/lab/${selected.demo}`}>Try demo</Link>}
                    </div>
                  </>
                ) : (
                  <>
                    <p className="label">Select a project</p>
                    <p style={{ marginTop: 10, color: 'var(--paper-muted)' }}>Choose any project on the map to see its summary, status and links. Everything here is also available as a plain list.</p>
                  </>
                )}
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
