import { describe, expect, it } from 'vitest';
import { runMatch, relevance, validate, evaluate, type StudentInput } from '../src/lib/matchmaker';
import { CATALOGUE, DEMO_TODAY, SCENARIOS } from '../src/lib/fixtures';

const scenario = (id: string) => SCENARIOS.find((s) => s.id === id)!.student;
const run = (s: StudentInput, today = DEMO_TODAY) => runMatch(s, CATALOGUE, today);

describe('Match Maker scenarios (stored fixtures)', () => {
  it('valid fit: CS 3.4/4 IELTS 6.5 gets a Ready programme at 100%', () => {
    const r = run(scenario('strong-fit'));
    expect(r.valid).toBe(true);
    const top = r.results[0];
    expect(top.programme.id).toBe('p1');
    expect(top.fit).toBe(100);
    expect(top.group).toBe('ready');
    expect(r.groups.ready.map((x) => x.programme.id)).toEqual(['p1']);
    // data science is related, meets CGPA 3.3 and IELTS 6.5 → 28+25+15+10+10
    expect(r.results.find((x) => x.programme.id === 'p2')!.fit).toBe(88);
    // France and BS programmes are excluded by country / level
    expect(r.excluded.find((x) => x.programme.id === 'p11')!.reason).toMatch(/country/);
    expect(r.excluded.find((x) => x.programme.id === 'p9')!.reason).toMatch(/level/);
  });

  it('below threshold: 2.6/4 removes programmes whose CGPA minimum is higher', () => {
    const r = run(scenario('below-threshold'));
    const ids = r.results.map((x) => x.programme.id);
    expect(ids).not.toContain('p1');
    expect(ids).not.toContain('p2');
    expect(r.excluded.find((x) => x.programme.id === 'p1')!.reason).toMatch(/below minimum 3\/4/);
    // no stated minimum and unclear rules stay visible
    expect(ids).toEqual(expect.arrayContaining(['p3', 'p4']));
  });

  it('missing requirement: no CGPA and no English keeps results visible but flagged', () => {
    const r = run(scenario('missing-data'));
    expect(r.results.length).toBeGreaterThan(0);
    for (const res of r.results) {
      expect(res.checks.find((c) => c.what === 'English')!.state).toBe('review');
      expect(res.group).not.toBe('ready');
    }
    expect(r.groups.check.length).toBeGreaterThan(0);
  });

  it('closed window: closed programme goes to the watchlist without open-now points', () => {
    const r = run(scenario('closed-window'));
    const closed = r.results.find((x) => x.programme.id === 'p6')!;
    expect(closed.group).toBe('closed');
    expect(closed.fit).toBe(90);
    expect(closed.checks.find((c) => c.what === 'Admission')!.note).toMatch(/closed/i);
  });

  it('no match: unrelated subject returns an empty result with reasons', () => {
    const r = run(scenario('no-match'));
    expect(r.valid).toBe(true);
    expect(r.results).toHaveLength(0);
    expect(r.excluded.length).toBe(CATALOGUE.length);
  });

  it('percentage grades are never converted to the 4.0 scale', () => {
    const r = run(scenario('percentage'));
    const p1 = r.results.find((x) => x.programme.id === 'p1')!;
    expect(p1.checks.find((c) => c.what === 'CGPA')!.state).toBe('review');
    expect(p1.group).toBe('check');
    const p5 = r.results.find((x) => x.programme.id === 'p5')!;
    expect(p5.checks.find((c) => c.what === 'CGPA')!.state).toBe('pass');
    // MOI accepted only where listed
    expect(r.results.find((x) => x.programme.id === 'p3')!.checks.find((c) => c.what === 'English')!.state).toBe('pass');
  });
});

describe('rules', () => {
  it('result recalculates when input changes', () => {
    const a = run(scenario('strong-fit')).results.length;
    const b = run({ ...scenario('strong-fit'), englishScore: 5.5 }).results.length;
    expect(b).toBeLessThan(a);
  });

  it('ties are ordered deterministically', () => {
    const r = run(scenario('strong-fit'));
    const fits = r.results.map((x) => x.fit);
    expect([...fits].sort((a, b) => b - a)).toEqual(fits);
    expect(run(scenario('strong-fit')).results.map((x) => x.programme.id)).toEqual(r.results.map((x) => x.programme.id));
  });

  it('invalid input is rejected with field messages', () => {
    const e = validate({ ...scenario('strong-fit'), cgpa: 4.6, englishScore: 6.3, degree: '' });
    expect(Object.keys(e).sort()).toEqual(['cgpa', 'degree', 'englishScore']);
    expect(run({ ...scenario('strong-fit'), cgpa: 4.6 }).valid).toBe(false);
  });

  it('subject relevance', () => {
    expect(relevance('BS Computer Science', 'Computer Science').level).toBe('DIRECT');
    expect(relevance('BS Computer Science', 'Data Science').level).toBe('RELATED');
    expect(relevance('BS Architecture', 'Computer Science').level).toBe('UNRELATED');
  });

  it('date window boundaries are inclusive', () => {
    const p = CATALOGUE[0];
    const s = scenario('strong-fit');
    const onDeadline = evaluate(s, p, p.deadline);
    const after = evaluate(s, p, '2027-03-02');
    expect('group' in onDeadline && onDeadline.group).toBe('ready');
    expect('group' in after && after.group).toBe('closed');
  });
});
