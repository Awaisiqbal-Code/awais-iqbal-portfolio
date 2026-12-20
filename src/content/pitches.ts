import data from './pitches.json';

type Pair = [string, string];
export type Slide =
  | { kind: 'cover'; id: string; eyebrow: string; title: string; lede: string; img?: string; alt?: string; mark?: string; markcap?: string; notes?: string }
  | { kind: 'statement'; id: string; eyebrow: string; text: string; notes?: string }
  | { kind: 'cards'; id: string; tone?: string; eyebrow: string; h: string; items: Pair[]; note?: string; notes?: string }
  | { kind: 'flow'; id: string; tone?: string; eyebrow: string; h: string; cols?: number; hot?: number[]; items: Pair[]; pills?: string[]; note?: string; notes?: string }
  | { kind: 'split'; id: string; tone?: string; eyebrow: string; h: string; img: string; alt: string; bullets: string[]; notes?: string }
  | { kind: 'compare'; id: string; eyebrow: string; h: string; them?: string; rows: [string, string, string][]; notes?: string }
  | { kind: 'nums'; id: string; tone?: string; eyebrow: string; h: string; items: [string, string, string][]; small?: boolean; source: string; notes?: string }
  | { kind: 'trio'; id: string; eyebrow: string; h: string; items: [string, string, string, string][]; notes?: string }
  | { kind: 'close'; id: string; eyebrow: string; h: string; next?: Pair[]; links: Pair[]; notes?: string };

export interface Pitch {
  title: string;
  short: string;
  slides: Slide[];
}

/** High-level pitch per case file. Content mirrors the presentation decks; every claim comes from the case file's evidence. */
export const PITCHES = data as unknown as Record<string, Pitch>;
export const pitchFor = (slug: string): Pitch | undefined => PITCHES[slug];
export const compareOf = (p: Pitch) => p.slides.find((s) => s.kind === 'compare') as Extract<Slide, { kind: 'compare' }> | undefined;
export const statementOf = (p: Pitch) => p.slides.find((s) => s.kind === 'statement') as Extract<Slide, { kind: 'statement' }> | undefined;
