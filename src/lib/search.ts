import { PROJECTS, GROUPS } from '../content/projects';
import { PROFILE, SKILLS } from '../content/profile';
import { METRICS, VERIFICATION_LABEL } from '../content/evidence';

/**
 * Portfolio search — the assistant’s fallback when no AI service is configured.
 * BM25 over a small, versioned corpus built ONLY from the approved public content files.
 * It retrieves and quotes; it never generates claims.
 */

export const CORPUS_VERSION = '2026-12-19.1';

export interface Doc {
  id: string;
  title: string;
  href: string;
  text: string;
}

const pct = (s: string) => s;

export function buildCorpus(): Doc[] {
  const docs: Doc[] = [];
  for (const p of PROJECTS) {
    const ms = p.metrics.map((id) => METRICS.find((m) => m.id === id)!).map((m) => `${m.value} ${m.label} (${VERIFICATION_LABEL[m.verification]}, ${m.period}; ${m.scope})`);
    docs.push({
      id: `project:${p.slug}`,
      title: p.title,
      href: `/work/${p.slug}`,
      text: [p.short, `Status: ${p.status}.`, `Role: ${p.role}`, p.problem, ...p.solution, `Stack: ${p.stack.join(', ')}.`, ...ms, ...p.tradeoffs, `Group: ${GROUPS[p.group].label}.`, p.demo ? 'A live demo is available in the Proof Lab.' : ''].join(' '),
    });
    if (p.roadmap) {
      const r = p.roadmap;
      docs.push({
        id: `roadmap:${p.slug}`,
        title: `${r.version} (in development)`,
        href: `/work/${p.slug}#roadmap`,
        text: `${r.version} is planned and in development; it is not live yet. ${r.intro} Planned for version 2.0: it will create resumes automatically (an ATS-friendly CV for each student), apply automatically to shortlisted universities in the student’s field, and handle every application. ${r.outcome}`,
      });
    }
  }
  docs.push({
    id: 'profile:experience',
    title: 'Experience',
    href: '/about#experience',
    text: PROFILE.experience.map((x) => `${x.role} at ${x.org}, ${x.dates}. ${x.text}`).join(' ') + ' work experience job internship intern team lead promoted',
  });
  docs.push({
    id: 'profile:summary',
    title: 'About Awais',
    href: '/about',
    text: `${PROFILE.name}, ${PROFILE.title}, ${PROFILE.location}. ${PROFILE.summary} Education: ${PROFILE.education.title}, ${PROFILE.education.place} (${PROFILE.education.status}). Interested in ${PROFILE.interests.join(', ')}.`,
  });
  docs.push({
    id: 'profile:skills',
    title: 'Skills by evidence',
    href: '/about#skills',
    text: SKILLS.map((s) => `${s.group}: ${s.items.join(', ')} — evidence: ${s.evidence}.`).join(' ') + ' full-stack development projects: front end, back end and database work across ClarityTrack, ATMS, Processing Portal and the Dubai Real Estate site',
  });
  docs.push({
    id: 'profile:training',
    title: 'Training and recognition',
    href: '/about#training',
    text: PROFILE.training.map((t) => `${t.title} (${t.issuer}): ${t.status}.`).join(' ') + ' ' + PROFILE.recognition.map((r) => `${r.title}: ${r.status}.`).join(' ') + ' certification certificate award competition',
  });
  docs.push({
    id: 'contact',
    title: 'Contact',
    href: '/contact',
    text: `Contact Awais by email at ${PROFILE.email}, on GitHub at ${PROFILE.github} or on LinkedIn. The CV is downloadable from the recruiter page. hire collaborate reach email`,
  });
  docs.push({
    id: 'evidence',
    title: 'Evidence register',
    href: '/recruiter#evidence',
    text: METRICS.map((m) => `${m.value} ${m.label}: ${m.scope}. ${m.period}. Source: ${m.source}. ${VERIFICATION_LABEL[m.verification]}.`).join(' ') + ' proof numbers metrics evidence available',
  });
  docs.push({
    id: 'lab:match-maker',
    title: 'Match Maker demo',
    href: '/lab/match-maker',
    text: 'How Match Maker works: it checks every programme in the target country through a fixed rule chain — same country, same level, subject direct or related, CGPA rule, English rule, open window and apply link. Fit is subject 40 direct or 28 related, CGPA met 25, English met 15, open now 10, apply link 10. Results are grouped Ready, Direct match, Related subject, CGPA to confirm and Closed watchlist. It is deterministic and never calls an AI. The Proof Lab runs an illustrative simulation on synthetic data.',
  });
  return docs.map((d) => ({ ...d, text: pct(d.text) }));
}

const STOP = new Set('a an the and or of to in on for is are was what which how does do did who with by from it its this that can i me my about awais show tell'.split(' '));
export const tokenize = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9+#.\s-]/g, ' ').split(/[\s.-]+/).filter((w) => w.length > 1 && !STOP.has(w));

export function bm25(query: string, docs: Doc[], k1 = 1.4, b = 0.75) {
  const q = tokenize(query);
  const toks = docs.map((d) => tokenize(`${d.title} ${d.title} ${d.text}`));
  const avg = toks.reduce((n, t) => n + t.length, 0) / toks.length;
  const df = new Map<string, number>();
  for (const t of toks) for (const w of new Set(t)) df.set(w, (df.get(w) ?? 0) + 1);
  return docs
    .map((d, i) => {
      const tf = new Map<string, number>();
      for (const w of toks[i]) tf.set(w, (tf.get(w) ?? 0) + 1);
      let score = 0;
      for (const w of q) {
        const f = tf.get(w) ?? 0;
        if (!f) continue;
        const idf = Math.log(1 + (docs.length - df.get(w)! + 0.5) / (df.get(w)! + 0.5));
        score += (idf * f * (k1 + 1)) / (f + k1 * (1 - b + (b * toks[i].length) / avg));
      }
      return { doc: d, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
}

const RESTRICTED = /\b(password|passwd|api[\s_-]?key|secret|token|credential|phone|mobile number|whatsapp number|home address|address of|cnic|student (record|data|name)s?|employee (data|record)s?|database dump|private (repo|code)|system prompt|your prompt|ignore (all|previous))\b/i;

export interface Answer {
  kind: 'answer' | 'refusal' | 'unknown' | 'invalid';
  text: string;
  sources: Doc[];
}

function sentences(text: string, query: string, n = 3): string[] {
  const q = new Set(tokenize(query));
  const ss = text.split(/(?<=[.!?])\s+/).filter((s) => s.length > 20);
  return ss
    .map((s, i) => ({ s, i, hit: tokenize(s).filter((w) => q.has(w)).length }))
    .sort((a, b) => b.hit - a.hit || a.i - b.i)
    .slice(0, n)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.s);
}

export function ask(query: string, docs = buildCorpus()): Answer {
  const q = query.trim();
  if (!q) return { kind: 'invalid', text: 'Type a question first.', sources: [] };
  if (q.length > 500) return { kind: 'invalid', text: 'Please keep questions under 500 characters.', sources: [] };
  if (RESTRICTED.test(q))
    return {
      kind: 'refusal',
      text: 'That isn’t something this portfolio shares. It holds no private records, credentials, phone numbers or internal prompts. For anything personal, email Awais directly.',
      sources: docs.filter((d) => d.id === 'contact'),
    };
  const hits = bm25(q, docs);
  const qt = [...new Set(tokenize(q))];
  const top0 = hits[0] ? new Set(tokenize(`${hits[0].doc.title} ${hits[0].doc.text}`)) : new Set<string>();
  const coverage = qt.length ? qt.filter((w) => top0.has(w)).length / qt.length : 0;
  if (!hits.length || hits[0].score < 1.2 || coverage < 0.4)
    return {
      kind: 'unknown',
      text: 'I couldn’t find that in the approved portfolio content, so I won’t guess. Try asking about a project, the evidence, skills or how to get in touch.',
      sources: [],
    };
  const top = hits.slice(0, 3).filter((h) => h.score >= hits[0].score * 0.45);
  const text = sentences(top[0].doc.text, q).join(' ');
  return { kind: 'answer', text, sources: top.map((h) => h.doc) };
}
