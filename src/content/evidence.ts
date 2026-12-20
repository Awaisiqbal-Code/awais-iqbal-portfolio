import type { Metric } from './types';

/**
 * Single source of truth for every number shown on the site.
 * Never repeat a figure elsewhere as a literal — reference it by id.
 */
export const METRICS: Metric[] = [
  {
    id: 'pp-profiles',
    value: '400+',
    label: 'student profiles',
    scope: 'Processing Portal, one consultancy’s live system (not independent customers)',
    period: 'Reported December 2026',
    source: 'Processing Portal public README (“In production use”) and owner overview',
    verification: 'repo-verified',
  },
  {
    id: 'pp-applications',
    value: '2,800+',
    label: 'university applications',
    scope: 'Processing Portal, applications tracked inside the live system',
    period: 'Reported December 2026',
    source: 'Processing Portal public README and owner overview',
    verification: 'repo-verified',
  },
  {
    id: 'pp-documents',
    value: '4,700+',
    label: 'document records',
    scope: 'Processing Portal, student document records in the live system',
    period: 'Reported December 2026',
    source: 'Processing Portal public README and owner overview',
    verification: 'repo-verified',
  },
  {
    id: 'pp-programmes',
    value: '1,000+',
    label: 'university programmes in the catalogue',
    scope: 'Processing Portal catalogue used by Match Maker',
    period: 'Reported December 2026',
    source: 'Processing Portal public README',
    verification: 'repo-verified',
  },
  {
    id: 'vercel-deploys',
    value: '120',
    label: 'Vercel deployments',
    scope: 'All of the owner’s Vercel projects combined; deployments are pushes, not users',
    period: 'Calendar year 2026',
    source: 'Owner-reported Vercel year summary (not independently inspected)',
    verification: 'owner-reported',
  },
  {
    id: 'vercel-projects',
    value: '16',
    label: 'Vercel projects',
    scope: 'Projects deployed on the owner’s Vercel account',
    period: 'Calendar year 2026',
    source: 'Owner-reported Vercel year summary (not independently inspected)',
    verification: 'owner-reported',
  },
  {
    id: 'rsh-universities',
    value: '108',
    label: 'universities',
    scope: 'ReaderSH catalogue',
    period: 'Reported 2026',
    source: 'Owner overview; the public repository ships no database, so the count could not be checked',
    verification: 'owner-reported',
  },
  {
    id: 'rsh-programmes',
    value: '1,099',
    label: 'programmes',
    scope: 'ReaderSH catalogue',
    period: 'Reported 2026',
    source: 'Owner overview; the public repository ships no database, so the count could not be checked',
    verification: 'owner-reported',
  },
];

export const metric = (id: string): Metric => {
  const m = METRICS.find((x) => x.id === id);
  if (!m) throw new Error(`Unknown metric ${id}`);
  return m;
};

export const VERIFICATION_LABEL: Record<Metric['verification'], string> = {
  'repo-verified': 'Stated in public repository',
  'owner-reported': 'Owner-reported',
  'code-verified': 'Confirmed in source code',
};
