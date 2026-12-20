import { describe, expect, it } from 'vitest';
import { PITCHES } from '../src/content/pitches';
import { PROJECTS } from '../src/content/projects';

describe('pitches', () => {
  it('exist for every case file and only for case files', () => {
    expect(Object.keys(PITCHES).sort()).toEqual(PROJECTS.map((p) => p.slug).sort());
  });
  it('open with a cover, end with a close and use unique slide ids', () => {
    for (const p of Object.values(PITCHES)) {
      expect(p.slides[0].kind).toBe('cover');
      expect(p.slides.at(-1)!.kind).toBe('close');
      expect(new Set(p.slides.map((s) => s.id)).size).toBe(p.slides.length);
    }
  });
  it('carry no internal placeholders', () => {
    const text = JSON.stringify(PITCHES);
    expect(text).not.toMatch(/\[(Screenshots|Live link|Results)\]|To add before presenting|TODO/i);
  });
  it('reference images that ship with the site', () => {
    const imgs = JSON.stringify(PITCHES).match(/media\/tour\/[\w-]+\.webp/g) ?? [];
    expect(imgs.length).toBeGreaterThan(5);
    const shipped = new Set(Object.keys(import.meta.glob('/public/media/tour/*.webp')).map((k) => k.replace('/public/', '')));
    for (const f of imgs) {
      expect(shipped.has(f), f).toBe(true);
      expect(shipped.has(f.replace('.webp', '-720.webp')), f).toBe(true);
    }
  });
});
