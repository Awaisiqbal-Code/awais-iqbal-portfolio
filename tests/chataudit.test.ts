import { describe, expect, it } from 'vitest';
import { average, extractCgpa, formatDuration, replyState, responsePairs, SAMPLE_CHAT, tierFromCgpa } from '../src/lib/chataudit';

describe('chat audit (CSR documented rules)', () => {
  it('spec example A04/A05: 7 min and 12 min, average 9 min 30 s over 2 pairs', () => {
    const { pairs, invalid } = responsePairs(SAMPLE_CHAT);
    expect(pairs.map((p) => p.seconds / 60)).toEqual([7, 12]);
    expect(invalid).toBe(0);
    expect(formatDuration(average(pairs))).toBe('9 min 30 s');
  });

  it('average is N/A, never 0, when there are no pairs', () => {
    expect(formatDuration(average([]))).toBe('N/A');
  });

  it('reply states', () => {
    expect(replyState(SAMPLE_CHAT)).toBe('Replied');
    expect(replyState([...SAMPLE_CHAT, { at: '2026-11-18T11:00', dir: 'in', text: 'Any update?' }])).toBe('Awaiting Counselor Reply');
    expect(replyState([{ at: '2026-11-18T09:00', dir: 'in', text: 'Hello' }])).toBe('No Reply Observed');
    expect(replyState([{ at: '2026-11-18T09:00', dir: 'out', text: 'Reminder' }])).toBe('No Action Required');
    expect(replyState([])).toBe('Unknown');
  });

  it('undated messages are excluded, not guessed', () => {
    const { pairs } = responsePairs([{ at: 'unknown', dir: 'in', text: 'x' }, ...SAMPLE_CHAT]);
    expect(pairs).toHaveLength(2);
  });

  it('CGPA bands', () => {
    expect(extractCgpa(SAMPLE_CHAT)).toBe(3.4);
    expect(tierFromCgpa(3.7)).toBe('Very Hot');
    expect(tierFromCgpa(3.4)).toBe('Hot');
    expect(tierFromCgpa(2.6)).toBe('Average');
    expect(tierFromCgpa(2.5)).toBe('Cold');
    expect(extractCgpa([{ at: '2026-11-18T10:00', dir: 'in', text: 'gpa 4.5' }])).toBeNull();
  });
});
