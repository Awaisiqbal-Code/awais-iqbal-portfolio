import type { Project } from '../../content/types';

/** Layered left-to-right diagram drawn from the components listed in the case file data. */
export function Diagram({ arch, title }: { arch: Project['architecture']; title: string }) {
  const { nodes, edges } = arch;
  const depth = new Map<string, number>(nodes.map((n) => [n.id, 0]));
  for (let i = 0; i < nodes.length; i++)
    for (const e of edges) depth.set(e.to, Math.max(depth.get(e.to)!, depth.get(e.from)! + 1));
  const cols = Math.max(...depth.values()) + 1;
  const byCol: string[][] = Array.from({ length: cols }, () => []);
  for (const n of nodes) byCol[depth.get(n.id)!].push(n.id);
  const rows = Math.max(...byCol.map((c) => c.length));
  const W = 200, H = 76, GX = 84, GY = 34;
  const width = cols * W + (cols - 1) * GX + 20;
  const height = rows * H + (rows - 1) * GY + 20;
  const pos = new Map<string, { x: number; y: number }>();
  byCol.forEach((ids, c) => {
    const offset = ((rows - ids.length) * (H + GY)) / 2;
    ids.forEach((id, r) => pos.set(id, { x: 10 + c * (W + GX), y: 10 + offset + r * (H + GY) }));
  });
  const titleId = `dg-${title.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <figure className="diagram" style={{ margin: 0 }}>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ minWidth: Math.round(width * 0.8) }} role="img" aria-labelledby={titleId}>
        <title id={titleId}>
          {`${title} architecture: ` + edges.map((e) => `${nodes.find((n) => n.id === e.from)!.label} to ${nodes.find((n) => n.id === e.to)!.label} (${e.label})`).join('; ')}
        </title>
        <defs>
          <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 10 5 0 10z" fill="#C8C1B0" />
          </marker>
        </defs>
        {edges.map((e, i) => {
          const a = pos.get(e.from)!, b = pos.get(e.to)!;
          const x1 = a.x + W, y1 = a.y + H / 2, x2 = b.x - 2, y2 = b.y + H / 2;
          const mx = (x1 + x2) / 2;
          return (
            <g key={i}>
              <path d={`M${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`} stroke="#C8C1B0" strokeWidth="1.25" fill="none" markerEnd="url(#ah)" />
              <text x={mx} y={(y1 + y2) / 2 - 7} textAnchor="middle" fontSize="11.5" fill="#AAA597" fontFamily="Inter Variable, sans-serif" stroke="#1E1C17" strokeWidth="4" paintOrder="stroke">{e.label}</text>
            </g>
          );
        })}
        {nodes.map((n) => {
          const p = pos.get(n.id)!;
          return (
            <g key={n.id}>
              <rect x={p.x} y={p.y} width={W} height={H} rx="7" fill="#25231E" stroke="#6D6858" />
              <text x={p.x + 14} y={p.y + 30} fontSize="15" fontWeight="600" fill="#EEE8D7" fontFamily="Inter Variable, sans-serif">{n.label}</text>
              <text x={p.x + 14} y={p.y + 52} fontSize="12" fill="#AAA597" fontFamily="JetBrains Mono, monospace">{n.note.length > 28 ? n.note.slice(0, 27) + '…' : n.note}</text>
            </g>
          );
        })}
      </svg>
      <figcaption className="meta" style={{ marginTop: 12 }}>
        {arch.verified ? 'Verified from source: ' : 'Conceptual: '}
        {arch.caption} Arrows show data or control flow; labels name what moves.
      </figcaption>
    </figure>
  );
}
