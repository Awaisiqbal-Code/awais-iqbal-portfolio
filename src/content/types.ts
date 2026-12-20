export type Verification =
  | 'repo-verified' // stated in a public repository README/doc that was inspected
  | 'owner-reported' // stated by the owner (overview, CV) with no independent proof inspected
  | 'code-verified'; // confirmed by reading source code

export interface Metric {
  id: string;
  value: string;
  label: string;
  scope: string;
  period: string;
  source: string;
  verification: Verification;
}

export interface Asset {
  src: string;
  thumb?: string;
  alt: string;
  caption: string;
  source: string;
  width: number;
  height: number;
}

export interface ProjectLink {
  label: string;
  href: string;
  kind: 'repo' | 'live' | 'demo' | 'doc';
}

export type Group = 'admissions' | 'operations' | 'ai-tools' | 'client';

export interface ArchNode {
  id: string;
  label: string;
  note: string;
}
export interface ArchEdge {
  from: string;
  to: string;
  label: string;
}

export interface Project {
  slug: string;
  title: string;
  short: string;
  group: Group;
  layers: Array<'data' | 'intelligence' | 'workflows' | 'products'>;
  status: string;
  statusSource: Verification;
  role: string;
  roleSource: Verification;
  problem: string;
  users: string;
  solution: string[];
  workflows: string[];
  tradeoffs: string[];
  privacy: string[];
  stack: string[];
  stackSource: string;
  architecture: {
    verified: boolean;
    caption: string;
    nodes: ArchNode[];
    edges: ArchEdge[];
  };
  metrics: string[]; // ids into the evidence register
  assets: Asset[];
  limitations: string[];
  next: string[];
  /** A version that is being built now; shown with an explicit in-development label, never as a delivered feature. */
  roadmap?: { version: string; status: string; intro: string; steps: [string, string][]; outcome: string };
  links: ProjectLink[];
  demo?: string; // lab route slug
  evidenceNote: string;
}
