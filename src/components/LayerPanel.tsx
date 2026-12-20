import { Link } from 'react-router-dom';
import { LAYERS, projectsForLayer, type LayerId } from '../content/layers';
import { Icon } from './ui';

export function LayerPanel({ selected, onClear }: { selected: LayerId | null; onClear: () => void }) {
  const layer = LAYERS.find((l) => l.id === selected);
  return (
    <div id="layer-panel" className="layer-panel" aria-live="polite">
      {layer ? (
        <>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <p className="label">Layer</p>
            <button type="button" className="btn btn-quiet" onClick={onClear} style={{ minHeight: 36, padding: '6px 12px' }}>
              Clear <span className="sr-only">selection</span>
              <span className="meta" aria-hidden="true">Esc</span>
            </button>
          </div>
          <h3 style={{ marginTop: 8 }}>{layer.title}</h3>
          <p className="meta" style={{ marginTop: 8, fontSize: 15, color: 'var(--paper-muted)' }}>{layer.purpose}</p>
          <ul>
            {projectsForLayer(layer.id).map((p) => (
              <li key={p.slug}>
                <Link to={`/work/${p.slug}`}>
                  <span>{p.title}</span>
                  <Icon name="arrow-r" />
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <p className="label">How to read the atlas</p>
          <p style={{ marginTop: 10, color: 'var(--paper-muted)', fontSize: 15 }}>
            Four layers of engineering work, from records at the top to the products people use at the base. Select a layer to see the projects that do that kind of work. The layers are a way of reading the portfolio, not a claim that the projects share one system.
          </p>
        </>
      )}
    </div>
  );
}
