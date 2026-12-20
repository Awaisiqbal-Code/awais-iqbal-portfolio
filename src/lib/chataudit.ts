/**
 * Chat audit metrics — illustrative re-implementation of rules documented in the public CSR
 * repository (AUDIT_METRICS_CRITERIA_2026-11-18.md, sections 3, 4 and 6). Synthetic data only.
 */

export type Direction = 'in' | 'out';
export interface Message {
  at: string; // ISO-like local timestamp "YYYY-MM-DDTHH:MM"
  dir: Direction;
  text: string;
}

export interface Pair {
  customerAt: string;
  replyAt: string;
  seconds: number;
}

export type ReplyState = 'Replied' | 'Awaiting Counselor Reply' | 'No Reply Observed' | 'No Action Required' | 'Unknown';

const t = (s: string) => {
  const ms = Date.parse(s.length === 16 ? `${s}:00Z` : s);
  return Number.isNaN(ms) ? null : ms;
};

/** Sort by time; drop and count undated messages instead of guessing. */
export function clean(messages: Message[]) {
  const dated = messages.filter((m) => t(m.at) !== null);
  return { dated: [...dated].sort((a, b) => (t(a.at)! - t(b.at)!)), undated: messages.length - dated.length };
}

/** Consecutive inbound messages collapse into one turn; the first following reply closes it. */
export function responsePairs(messages: Message[]): { pairs: Pair[]; invalid: number } {
  const { dated } = clean(messages);
  const pairs: Pair[] = [];
  let invalid = 0;
  let turnStart: string | null = null;
  for (const m of dated) {
    if (m.dir === 'in') {
      if (turnStart === null) turnStart = m.at;
    } else if (turnStart !== null) {
      const seconds = (t(m.at)! - t(turnStart)!) / 1000;
      if (seconds < 0) invalid++;
      else pairs.push({ customerAt: turnStart, replyAt: m.at, seconds });
      turnStart = null;
    }
  }
  return { pairs, invalid };
}

export function average(pairs: Pair[]): number | null {
  if (!pairs.length) return null; // N/A, never 0
  return pairs.reduce((n, p) => n + p.seconds, 0) / pairs.length;
}

export function replyState(messages: Message[]): ReplyState {
  if (!messages.length) return 'Unknown';
  const { dated } = clean(messages);
  if (!dated.length) return 'Unknown';
  const lastIn = dated.map((m) => m.dir).lastIndexOf('in');
  if (lastIn === -1) return 'No Action Required';
  if (dated.slice(lastIn + 1).some((m) => m.dir === 'out')) return 'Replied';
  if (dated.slice(0, lastIn).some((m) => m.dir === 'out')) return 'Awaiting Counselor Reply';
  return 'No Reply Observed';
}

/** Explicit CGPA in the conversation text; values above 4.0 are rejected as impossible. */
export function extractCgpa(messages: Message[]): number | null {
  const re = /\b(?:c?gpa)\s*[:=]?\s*([0-4](?:\.\d{1,2})?)(?:\s*\/\s*4(?:\.0)?)?\b|\b([0-4]\.\d{1,2})\s*\/\s*4(?:\.0)?\b/i;
  for (const m of messages) {
    if (m.dir !== 'in') continue;
    const x = re.exec(m.text);
    if (x) {
      const v = parseFloat(x[1] ?? x[2]);
      if (v > 0 && v <= 4) return v;
    }
  }
  return null;
}

export type Tier = 'Very Hot' | 'Hot' | 'Average' | 'Cold';
export function tierFromCgpa(cgpa: number): Tier {
  if (cgpa >= 3.7) return 'Very Hot';
  if (cgpa >= 3.1) return 'Hot';
  if (cgpa >= 2.6) return 'Average';
  return 'Cold';
}

export function formatDuration(seconds: number | null): string {
  if (seconds === null) return 'N/A';
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  if (m >= 60) return `${Math.floor(m / 60)} h ${m % 60} min`;
  return s ? `${m} min ${s} s` : `${m} min`;
}

export const SAMPLE_CHAT: Message[] = [
  { at: '2026-11-18T10:00', dir: 'in', text: 'Hi, I want to apply for a master’s in Italy.' },
  { at: '2026-11-18T10:02', dir: 'in', text: 'My CGPA is 3.4/4 and IELTS 6.5.' },
  { at: '2026-11-18T10:07', dir: 'out', text: 'Thanks! Which subject did you study?' },
  { at: '2026-11-18T10:20', dir: 'in', text: 'BS Computer Science, graduated 2026.' },
  { at: '2026-11-18T10:32', dir: 'out', text: 'Great, I will share a shortlist today.' },
];
