import { PROJECTS } from './projects';

export type LayerId = 'data' | 'intelligence' | 'workflows' | 'products';

export const LAYERS: Array<{ id: LayerId; label: string; title: string; purpose: string }> = [
  {
    id: 'data',
    label: 'Data',
    title: 'Data',
    purpose: 'Catalogues and records: programme requirements, student files, documents and message histories, kept structured and traceable to their source.',
  },
  {
    id: 'intelligence',
    label: 'Intelligence',
    title: 'Intelligence',
    purpose: 'The reasoning step: explainable matching rules, OCR and AI-assisted extraction, text models and deterministic audit metrics.',
  },
  {
    id: 'workflows',
    label: 'Workflows',
    title: 'Workflows',
    purpose: 'How people and automation coordinate: approvals, verification queues, pending trackers, shifts and review loops.',
  },
  {
    id: 'products',
    label: 'Products',
    title: 'Products',
    purpose: 'What end users touch: portals, mobile apps, extensions and client websites.',
  },
];

/** Conceptual grouping only: these layers describe kinds of engineering work, not one shared architecture. */
export const projectsForLayer = (id: LayerId) => PROJECTS.filter((p) => p.layers.includes(id));
