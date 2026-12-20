import { PROJECTS, projectBySlug } from './content/projects';
import { pitchFor } from './content/pitches';

export const SITE = 'Awais Iqbal';

export interface PageMeta {
  title: string;
  description: string;
}

const STATIC: Record<string, PageMeta> = {
  '/': { title: 'Awais Iqbal — I build what works', description: 'AI & Generative AI Developer in Lahore. Working systems, verified evidence and live demos: the Processing Portal, Match Maker and seven more case files.' },
  '/work': { title: 'Work — System Atlas', description: 'Eight projects grouped by purpose: admissions, operations, AI tools and client work. Search, filter or browse as a list.' },
  '/pitches': { title: 'Pitches — every project in two minutes', description: 'Short, high-level presentations: the problem, the idea and why each project is different from the usual way.' },
  '/lab': { title: 'Proof Lab', description: 'Runnable demos on synthetic data: Match Maker student-to-programme matching and a chat audit response-time calculator.' },
  '/lab/match-maker': { title: 'Match Maker demo — Proof Lab', description: 'Edit a sample student and watch an explainable rule chain rank synthetic programmes by fit. Illustrative simulation, not production output.' },
  '/lab/chat-audit': { title: 'Chat audit demo — Proof Lab', description: 'Response pairs, reply state and lead tier computed from a synthetic conversation using the documented CSR rules.' },
  '/about': { title: 'About Awais Iqbal', description: 'Profile, skills grouped by evidence, education, training in progress and competition entries, stated as they are.' },
  '/recruiter': { title: 'Recruiter view', description: 'One page: what Awais can demonstrate, with project links, evidence sources, CV and contact.' },
  '/ask': { title: 'Ask about Awais’s work', description: 'Portfolio search over approved case files. Answers cite their sources and say so when something isn’t covered.' },
  '/contact': { title: 'Contact Awais Iqbal', description: 'Email, GitHub and LinkedIn for roles, internships and collaborations.' },
  '/privacy': { title: 'Privacy', description: 'What this site stores (nothing by default), how demos and search work, and what data is never shown.' },
};

export function metaFor(path: string): PageMeta {
  const clean = path.replace(/\/+$/, '') || '/';
  if (STATIC[clean]) return STATIC[clean];
  const m = clean.match(/^\/work\/([^/]+)$/);
  if (m) {
    const p = projectBySlug(m[1]);
    if (p) return { title: `${p.title} — case file`, description: p.short };
  }
  const pm = clean.match(/^\/work\/([^/]+)\/pitch$/);
  if (pm) {
    const p = projectBySlug(pm[1]);
    const pt = pitchFor(pm[1]);
    if (p && pt) return { title: `${p.title} — the pitch`, description: `Why ${p.title} is different, in ${pt.slides.length} slides. ${p.short}` };
  }
  return { title: 'Page not found', description: 'This page does not exist.' };
}

export const ALL_PATHS = [...Object.keys(STATIC), ...PROJECTS.map((p) => `/work/${p.slug}`), ...PROJECTS.filter((p) => pitchFor(p.slug)).map((p) => `/work/${p.slug}/pitch`)];
