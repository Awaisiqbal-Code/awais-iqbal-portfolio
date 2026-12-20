import { useRef, useState, type ReactNode } from 'react';
import { metric, VERIFICATION_LABEL } from '../content/evidence';
import type { Asset } from '../content/types';

/** Resolve a public asset path for both root-hosted and relative (preview) builds. */
export const asset = (p: string) => `${import.meta.env.BASE_URL}${p.replace(/^\//, '')}`;

const PATHS: Record<string, ReactNode> = {
  'arrow-ur': <path d="M7 17 17 7M8 7h9v9" />,
  'arrow-r': <path d="M5 12h14M13 6l6 6-6 6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
  file: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></>,
  github: <path d="M9 19c-4 1.5-4-2-6-2.5m12 5v-3.5a3 3 0 0 0-.9-2.3c3-.3 6-1.4 6-6.4a5 5 0 0 0-1.4-3.5 4.6 4.6 0 0 0-.1-3.5s-1.1-.3-3.6 1.4a12.4 12.4 0 0 0-6.4 0C6.1 2.7 5 3 5 3a4.6 4.6 0 0 0-.1 3.5A5 5 0 0 0 3.5 10c0 5 3 6.1 6 6.4a3 3 0 0 0-.9 2.3V22" />,
  linkedin: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" /></>,
  'rot-l': <path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4" />,
  'rot-r': <path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v4h-4" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  reset: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="2" /></>,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>,
  layers: <path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5" />,
  list: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  play: <path d="M7 5v14l11-7z" />,
  pause: <path d="M8 5v14M16 5v14" />,
  check: <path d="m5 12 5 5 9-10" />,
};

export function Icon({ name, label }: { name: keyof typeof PATHS | string; label?: string }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden={label ? undefined : true} role={label ? 'img' : undefined} aria-label={label}>
      {PATHS[name]}
    </svg>
  );
}

export function ExternalLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export function MetricDetails({ id }: { id: string }) {
  const m = metric(id);
  return (
    <details>
      <summary>Source &amp; scope</summary>
      <p style={{ marginTop: 6 }}>
        {m.scope}. {m.period}. {m.source}.{' '}
        <span className={`verif ${m.verification === 'owner-reported' ? 'owner' : ''}`}>{VERIFICATION_LABEL[m.verification]}</span>
      </p>
    </details>
  );
}

export function Shot({ a, eager = false }: { a: Asset; eager?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  return (
    <figure className="shot" style={{ margin: 0 }}>
      <button ref={btn} type="button" onClick={() => ref.current?.showModal()} aria-label={`Enlarge screenshot: ${a.caption}`}>
        <img src={asset(a.thumb ?? a.src)} srcSet={a.thumb ? `${asset(a.thumb)} 720w, ${asset(a.src)} 1440w` : undefined} sizes="(max-width: 900px) 92vw, 720px" alt={a.alt} width={a.width} height={a.height} loading={eager ? 'eager' : 'lazy'} decoding="async" />
      </button>
      <figcaption>
        {a.caption} <span style={{ opacity: 0.8 }}>Source: {a.source}.</span>
      </figcaption>
      <dialog ref={ref} className="lightbox" aria-label={a.caption} onClose={() => btn.current?.focus()} onClick={(e) => e.target === ref.current && ref.current?.close()}>
        <div className="bar">
          <span>{a.caption}</span>
          <button type="button" className="btn btn-quiet" onClick={() => ref.current?.close()} aria-label="Close enlarged screenshot">
            <Icon name="x" /> Close
          </button>
        </div>
        <img src={asset(a.src)} alt={a.alt} width={a.width} height={a.height} loading="lazy" />
      </dialog>
    </figure>
  );
}

export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle');
  return (
    <span className="row">
      <button
        type="button"
        className="btn btn-quiet"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(email);
            setState('ok');
          } catch {
            setState('fail');
          }
        }}
      >
        <Icon name={state === 'ok' ? 'check' : 'copy'} /> {state === 'ok' ? 'Copied' : 'Copy email'}
      </button>
      <span role="status" className="meta">
        {state === 'fail' ? 'Copy isn’t allowed here — select the address above instead.' : state === 'ok' ? 'Email address copied.' : ''}
      </span>
    </span>
  );
}

export function SectionHead({ label, title, children }: { label?: string; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="stack" data-reveal style={{ marginBottom: 'var(--s9)', maxWidth: '72ch' }}>
      {label && <p className="label">{label}</p>}
      <h2 className="h2">{title}</h2>
      {children && <p className="lede">{children}</p>}
    </div>
  );
}

/** The CV ships with the site in both builds. */
export const resumeHref = (file: string) => asset(file);
