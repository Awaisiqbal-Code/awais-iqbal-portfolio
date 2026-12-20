import type { Programme, StudentInput } from './matchmaker';

/** Fixed “today” for the demo so results are reproducible. Visitors can change it. */
export const DEMO_TODAY = '2027-01-15';

/**
 * Synthetic catalogue. Every university and programme here is invented for the demo;
 * requirements do not describe any real institution.
 */
export const CATALOGUE: Programme[] = [
  { id: 'p1', university: 'Arcadia Polytechnic', publicUniversity: true, name: 'MSc Computer Science', country: 'Italy', level: 'MS', field: 'Computer Science', cgpa: { kind: 'min', value: 3.0, scale: '4' }, english: [{ kind: 'IELTS', min: 6.0 }], status: 'OPEN', opens: '2026-12-01', deadline: '2027-03-01', applyLink: true },
  { id: 'p2', university: 'Arcadia Polytechnic', publicUniversity: true, name: 'MSc Data Science and Analytics', country: 'Italy', level: 'MS', field: 'Data Science', cgpa: { kind: 'min', value: 3.3, scale: '4' }, english: [{ kind: 'IELTS', min: 6.5 }], status: 'OPEN', opens: '2026-11-15', deadline: '2027-02-15', applyLink: true },
  { id: 'p3', university: 'Lumen State University', publicUniversity: true, name: 'MSc Artificial Intelligence', country: 'Italy', level: 'MS', field: 'Artificial Intelligence', cgpa: { kind: 'unclear', text: 'Different requirements per country of degree' }, english: [{ kind: 'IELTS', min: 6.0 }, { kind: 'MOI' }], status: 'OPEN', opens: '2026-12-10', deadline: '2027-04-30', applyLink: true },
  { id: 'p4', university: 'Lumen State University', publicUniversity: true, name: 'MSc Electrical Engineering', country: 'Italy', level: 'MS', field: 'Electrical Engineering', cgpa: { kind: 'none' }, english: [{ kind: 'IELTS', min: 5.5 }], status: 'OPEN', opens: '2026-12-01', deadline: '2027-05-15', applyLink: false },
  { id: 'p5', university: 'Marrow Institute', publicUniversity: false, name: 'MSc Software Engineering', country: 'Italy', level: 'MS', field: 'Software Engineering', cgpa: { kind: 'min', value: 75, scale: '100' }, english: [{ kind: 'IELTS', min: 6.0 }], status: 'OPEN', opens: '2026-12-01', deadline: '2027-06-01', applyLink: true },
  { id: 'p6', university: 'Veridian University', publicUniversity: true, name: 'MSc Computer Engineering', country: 'Italy', level: 'MS', field: 'Computer Engineering', cgpa: { kind: 'min', value: 2.8, scale: '4' }, english: [{ kind: 'IELTS', min: 6.0 }], status: 'CLOSED', opens: '2026-09-01', deadline: '2026-11-30', applyLink: true },
  { id: 'p7', university: 'Veridian University', publicUniversity: true, name: 'MSc Management', country: 'Italy', level: 'MS', field: 'Business Management', cgpa: { kind: 'min', value: 3.0, scale: '4' }, english: [{ kind: 'IELTS', min: 6.5 }], status: 'OPEN', opens: '2026-12-01', deadline: '2027-03-31', applyLink: true },
  { id: 'p8', university: 'Veridian University', publicUniversity: true, name: 'MSc Economics and Data', country: 'Italy', level: 'MS', field: 'Economics', cgpa: { kind: 'min', value: 3.2, scale: '4' }, english: [{ kind: 'IELTS', min: 6.5 }], status: 'OPEN', opens: '2026-12-01', deadline: '2027-03-31', applyLink: true },
  { id: 'p9', university: 'Arcadia Polytechnic', publicUniversity: true, name: 'BSc Computer Science', country: 'Italy', level: 'BS', field: 'Computer Science', cgpa: { kind: 'min', value: 70, scale: '100' }, english: [{ kind: 'IELTS', min: 5.5 }], status: 'OPEN', opens: '2026-12-01', deadline: '2027-04-01', applyLink: true },
  { id: 'p10', university: 'Lumen State University', publicUniversity: true, name: 'BSc Biotechnology', country: 'Italy', level: 'BS', field: 'Biotechnology', cgpa: { kind: 'none' }, english: [{ kind: 'IELTS', min: 6.0 }], status: 'OPEN', opens: '2026-12-01', deadline: '2027-04-01', applyLink: true },
  { id: 'p11', university: 'Calder University of Technology', publicUniversity: true, name: 'MSc Computer Science', country: 'France', level: 'MS', field: 'Computer Science', cgpa: { kind: 'min', value: 3.0, scale: '4' }, english: [{ kind: 'IELTS', min: 6.5 }], status: 'OPEN', opens: '2026-12-01', deadline: '2027-02-28', applyLink: true },
  { id: 'p12', university: 'Calder University of Technology', publicUniversity: true, name: 'MSc Data Science', country: 'France', level: 'MS', field: 'Data Science', cgpa: { kind: 'min', value: 3.0, scale: '4' }, english: [{ kind: 'IELTS', min: 6.5 }], status: 'OPEN', opens: '2026-12-01', deadline: '2027-02-28', applyLink: true },
];

export interface Scenario {
  id: string;
  label: string;
  description: string;
  student: StudentInput;
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'strong-fit',
    label: 'Strong fit',
    description: 'CS graduate, 3.4/4, IELTS 6.5, applying to Italy.',
    student: { name: 'Sample Student A', country: 'Italy', level: 'MS', degree: 'BS Computer Science', cgpa: 3.4, scale: '4', englishKind: 'IELTS', englishScore: 6.5 },
  },
  {
    id: 'below-threshold',
    label: 'Below CGPA threshold',
    description: 'Same degree, 2.6/4: most programmes drop out on CGPA.',
    student: { name: 'Sample Student B', country: 'Italy', level: 'MS', degree: 'BS Computer Science', cgpa: 2.6, scale: '4', englishKind: 'IELTS', englishScore: 6.5 },
  },
  {
    id: 'missing-data',
    label: 'Missing requirements',
    description: 'No CGPA and no English test on file: results stay visible but flagged.',
    student: { name: 'Sample Student C', country: 'Italy', level: 'MS', degree: 'BS Software Engineering', cgpa: null, scale: '4', englishKind: 'NONE', englishScore: null },
  },
  {
    id: 'closed-window',
    label: 'Closed window',
    description: 'Computer engineering graduate whose best programme has closed.',
    student: { name: 'Sample Student D', country: 'Italy', level: 'MS', degree: 'BS Computer Engineering', cgpa: 3.1, scale: '4', englishKind: 'IELTS', englishScore: 6.0 },
  },
  {
    id: 'no-match',
    label: 'No match',
    description: 'Architecture graduate: no programme in the synthetic catalogue fits.',
    student: { name: 'Sample Student E', country: 'Italy', level: 'MS', degree: 'BS Architecture', cgpa: 3.6, scale: '4', englishKind: 'IELTS', englishScore: 7.0 },
  },
  {
    id: 'percentage',
    label: 'Percentage grades',
    description: 'Grades in % are never converted to the 4.0 scale.',
    student: { name: 'Sample Student F', country: 'Italy', level: 'MS', degree: 'BS Information Technology', cgpa: 78, scale: '100', englishKind: 'MOI', englishScore: null },
  },
];
