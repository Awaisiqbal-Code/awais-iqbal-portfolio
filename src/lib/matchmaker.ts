/**
 * Match Maker — illustrative re-implementation for the public Proof Lab.
 *
 * Follows the rule chain and fit weights documented in the public Processing Portal README
 * and MATCHMAKER.md (same country → same level → subject → CGPA → English → open window + link;
 * fit = subject 40 direct / 28 related + CGPA 25 + English 15 + open now 10 + apply link 10).
 * It is a simplified, pure TypeScript version written for synthetic data. It is NOT the
 * production code and its output is NOT production output.
 */

export type Level = 'BS' | 'MS';
export type Scale = '4' | '100';
export type EnglishKind = 'IELTS' | 'MOI' | 'NONE';
export type CheckState = 'pass' | 'review' | 'fail';
export type Relevance = 'DIRECT' | 'RELATED' | 'UNRELATED';
export type Group = 'ready' | 'direct' | 'related' | 'check' | 'closed';

export interface StudentInput {
  name: string;
  country: string;
  level: Level;
  degree: string;
  cgpa: number | null;
  scale: Scale;
  englishKind: EnglishKind;
  englishScore: number | null;
}

export type CgpaRule = { kind: 'none' } | { kind: 'unclear'; text: string } | { kind: 'min'; value: number; scale: Scale };
export type EnglishOption = { kind: 'IELTS'; min: number } | { kind: 'MOI' };

export interface Programme {
  id: string;
  university: string;
  publicUniversity: boolean;
  name: string;
  country: string;
  level: Level;
  field: string;
  cgpa: CgpaRule;
  english: EnglishOption[];
  status: 'OPEN' | 'CLOSED';
  opens: string; // YYYY-MM-DD
  deadline: string; // YYYY-MM-DD
  applyLink: boolean;
}

export interface Check {
  what: 'Level' | 'Subject' | 'CGPA' | 'English' | 'Admission';
  state: CheckState;
  note: string;
}

export interface MatchResult {
  programme: Programme;
  relevance: Exclude<Relevance, 'UNRELATED'>;
  group: Group;
  fit: number;
  checks: Check[];
  breakdown: Array<{ label: string; points: number; max: number }>;
}

export interface Exclusion {
  programme: Programme;
  reason: string;
}

export interface MatchReport {
  valid: boolean;
  errors: Partial<Record<keyof StudentInput, string>>;
  results: MatchResult[];
  excluded: Exclusion[];
  groups: Record<Group, MatchResult[]>;
}

export const GROUP_LABEL: Record<Group, string> = {
  ready: 'Ready',
  direct: 'Direct match',
  related: 'Related subject',
  check: 'CGPA to confirm',
  closed: 'Closed watchlist',
};

/* ---------- subject tags ---------- */

const TAGS: Array<[string, RegExp]> = [
  ['computing', /\b(computer|computing|software|information technology|\bit\b|artificial intelligence|\bai\b|cs\b)/i],
  ['data', /\b(data|statistics|analytics)\b/i],
  ['business', /\b(business|bba|mba|management|commerce|marketing|finance|accounting)\b/i],
  ['economics', /\b(economics?)\b/i],
  ['biology', /\b(biology|biotech\w*|life science\w*|genetics|microbiology)\b/i],
  ['chemistry', /\b(chemistry|chemical)\b/i],
  ['electrical', /\b(electrical|electronics?)\b/i],
  ['civil', /\b(civil)\b/i],
  ['architecture', /\b(architecture|urban)\b/i],
  ['mathematics', /\b(math\w*)\b/i],
];

const RELATED: Array<[string, string]> = [
  ['computing', 'data'],
  ['computing', 'electrical'],
  ['computing', 'mathematics'],
  ['data', 'mathematics'],
  ['data', 'economics'],
  ['business', 'economics'],
  ['biology', 'chemistry'],
  ['civil', 'architecture'],
];

export function tags(text: string): string[] {
  return TAGS.filter(([, re]) => re.test(text)).map(([t]) => t);
}

export function relevance(degree: string, field: string): { level: Relevance; note: string } {
  const a = tags(degree);
  const b = tags(field);
  const same = a.find((t) => b.includes(t));
  if (same) return { level: 'DIRECT', note: `Same subject area (${same})` };
  for (const x of a)
    for (const y of b)
      if (RELATED.some(([p, q]) => (p === x && q === y) || (p === y && q === x)))
        return { level: 'RELATED', note: `Related discipline (${x} → ${y}); prerequisites need checking` };
  if (a.length === 0) return { level: 'UNRELATED', note: 'Degree subject not recognised' };
  return { level: 'UNRELATED', note: `Unrelated subject (${a.join(', ')} → ${b.join(', ') || 'other'})` };
}

/* ---------- validation ---------- */

export function validate(s: StudentInput): MatchReport['errors'] {
  const e: MatchReport['errors'] = {};
  if (!s.degree.trim()) e.degree = 'Enter the last degree, for example “BS Computer Science”.';
  if (s.cgpa !== null) {
    if (!Number.isFinite(s.cgpa)) e.cgpa = 'CGPA must be a number.';
    else if (s.scale === '4' && (s.cgpa <= 0 || s.cgpa > 4)) e.cgpa = 'On the 4.0 scale CGPA must be above 0 and at most 4.0.';
    else if (s.scale === '100' && (s.cgpa <= 0 || s.cgpa > 100)) e.cgpa = 'A percentage must be above 0 and at most 100.';
  }
  if (s.englishKind === 'IELTS') {
    if (s.englishScore === null || !Number.isFinite(s.englishScore)) e.englishScore = 'Enter the IELTS overall band.';
    else if (s.englishScore < 0 || s.englishScore > 9 || (s.englishScore * 2) % 1 !== 0)
      e.englishScore = 'IELTS bands run from 0 to 9 in steps of 0.5.';
  }
  return e;
}

/* ---------- single programme ---------- */

function cgpaCheck(s: StudentInput, rule: CgpaRule): Check {
  if (rule.kind === 'none') return { what: 'CGPA', state: 'pass', note: 'No minimum CGPA stated' };
  if (rule.kind === 'unclear') return { what: 'CGPA', state: 'review', note: `Rule needs reading: “${rule.text}”` };
  const req = `${rule.value}${rule.scale === '4' ? '/4' : '%'}`;
  if (s.cgpa === null) return { what: 'CGPA', state: 'review', note: `Student CGPA missing; programme asks ${req}` };
  if (s.scale !== rule.scale)
    return { what: 'CGPA', state: 'review', note: `Different scales (${s.cgpa}${s.scale === '4' ? '/4' : '%'} vs ${req}); never converted — confirm with the university` };
  if (s.cgpa >= rule.value) return { what: 'CGPA', state: 'pass', note: `${s.cgpa} meets minimum ${req}` };
  return { what: 'CGPA', state: 'fail', note: `${s.cgpa} is below minimum ${req}` };
}

function englishCheck(s: StudentInput, opts: EnglishOption[]): Check {
  if (opts.length === 0) return { what: 'English', state: 'review', note: 'No English requirement saved — confirm on the university page' };
  if (s.englishKind === 'NONE') return { what: 'English', state: 'review', note: 'Student has no English test on file' };
  if (s.englishKind === 'MOI') {
    return opts.some((o) => o.kind === 'MOI')
      ? { what: 'English', state: 'pass', note: 'Medium-of-instruction letter accepted' }
      : { what: 'English', state: 'review', note: 'MOI not listed as accepted — IELTS may be required' };
  }
  const ielts = opts.filter((o): o is Extract<EnglishOption, { kind: 'IELTS' }> => o.kind === 'IELTS').map((o) => o.min);
  const score = s.englishScore ?? 0;
  if (ielts.length === 0) return { what: 'English', state: 'review', note: 'IELTS not listed; check accepted certificates' };
  const min = Math.min(...ielts);
  if (score >= min) return { what: 'English', state: 'pass', note: `IELTS ${score} meets ${min}` };
  if (opts.length > 1) return { what: 'English', state: 'review', note: `IELTS ${score} below ${min}; another certificate is accepted` };
  return { what: 'English', state: 'fail', note: `IELTS ${score} below the only stated IELTS ${min}` };
}

export function isOpen(p: Programme, today: string): boolean {
  return p.status === 'OPEN' && today >= p.opens && today <= p.deadline;
}

export function evaluate(s: StudentInput, p: Programme, today: string): MatchResult | Exclusion {
  if (p.country.toLowerCase() !== s.country.toLowerCase()) return { programme: p, reason: `Different country (${p.country})` };
  if (p.level !== s.level) return { programme: p, reason: `Different level (${p.level === 'MS' ? "Master's" : "Bachelor's"})` };
  const rel = relevance(s.degree, p.field);
  if (rel.level === 'UNRELATED') return { programme: p, reason: rel.note };

  const cg = cgpaCheck(s, p.cgpa);
  if (cg.state === 'fail') return { programme: p, reason: `CGPA: ${cg.note}` };
  const en = englishCheck(s, p.english);
  if (en.state === 'fail') return { programme: p, reason: `English: ${en.note}` };

  const open = isOpen(p, today);
  const adm: Check = open
    ? { what: 'Admission', state: 'pass', note: `Open until ${p.deadline}` }
    : { what: 'Admission', state: 'review', note: p.status === 'CLOSED' ? 'Call closed — watch for the next intake' : `Outside window ${p.opens} → ${p.deadline}` };

  const checks: Check[] = [
    { what: 'Level', state: 'pass', note: p.level === 'MS' ? "Master's" : "Bachelor's" },
    { what: 'Subject', state: rel.level === 'DIRECT' ? 'pass' : 'review', note: rel.note },
    cg,
    en,
    adm,
  ];

  const breakdown = [
    { label: rel.level === 'DIRECT' ? 'Subject: direct' : 'Subject: related', points: rel.level === 'DIRECT' ? 40 : 28, max: 40 },
    { label: 'CGPA met', points: cg.state === 'pass' ? 25 : 0, max: 25 },
    { label: 'English met', points: en.state === 'pass' ? 15 : 0, max: 15 },
    { label: 'Open now', points: open ? 10 : 0, max: 10 },
    { label: 'Apply link', points: p.applyLink ? 10 : 0, max: 10 },
  ];
  const fit = breakdown.reduce((n, b) => n + b.points, 0);

  let group: Group;
  if (!open) group = 'closed';
  else if (checks.every((c) => c.state === 'pass') && p.applyLink && p.publicUniversity) group = 'ready';
  else if (cg.state === 'review') group = 'check';
  else group = rel.level === 'DIRECT' ? 'direct' : 'related';

  return { programme: p, relevance: rel.level, group, fit, checks, breakdown };
}

/* ---------- whole catalogue ---------- */

export function runMatch(s: StudentInput, catalogue: Programme[], today: string): MatchReport {
  const errors = validate(s);
  const groups: MatchReport['groups'] = { ready: [], direct: [], related: [], check: [], closed: [] };
  if (Object.keys(errors).length) return { valid: false, errors, results: [], excluded: [], groups };
  const results: MatchResult[] = [];
  const excluded: Exclusion[] = [];
  for (const p of catalogue) {
    const r = evaluate(s, p, today);
    if ('reason' in r) excluded.push(r);
    else results.push(r);
  }
  // best fit first; ties broken alphabetically so the order is always the same
  results.sort((a, b) => b.fit - a.fit || a.programme.university.localeCompare(b.programme.university) || a.programme.name.localeCompare(b.programme.name));
  for (const r of results) groups[r.group].push(r);
  return { valid: true, errors, results, excluded, groups };
}
