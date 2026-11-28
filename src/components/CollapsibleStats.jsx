import { getRank } from '../utils/ranks.js';
import { IconChart } from './Icons.jsx';
import './CollapsibleStats.css';

/**
 * Panel de estadísticas plegable (modo enfoque / zen).
 */
export default function CollapsibleStats({ open, onToggle, streak, best, speed, accuracy }) {
  const { current, next, progress } = getRank(best);

  return (
    <section className={`stats ${open ? 'is-open' : 'is-collapsed'}`} aria-label="Estadísticas">
      <div className="stats__bar">
        <button
          type="button"
          className={`btn-3d btn-3d--sm ${open ? '' : 'btn-3d--secondary'}`}
          aria-expanded={open}
          aria-controls="stats-panel"
          onClick={onToggle}
        >
          <IconChart />
          {open ? 'Ocultar Stats' : 'Ver Stats'}
        </button>

        {!open && (
          <div className="stats__mini" aria-live="polite">
            <span className="badge-3d badge-3d--primary">Racha {streak}</span>
            <span className="badge-3d">Récord {best}</span>
            <span className="badge-3d badge-3d--warning stats__mini-rank">
              {current.icon} {current.name}
            </span>
          </div>
        )}
      </div>

      {open && (
        <div id="stats-panel" className="stats__grid">
          <article className="stat card-3d card-3d--interactive">
            <span className="stat__label">
              <span className="stat__label-full">Racha actual</span>
              <span className="stat__label-short">Racha</span>
            </span>
            <strong className="stat__value stat__value--primary">{streak}</strong>
            <span className="stat__hint">dígitos seguidos</span>
          </article>

          <article className="stat card-3d card-3d--interactive">
            <span className="stat__label">
              <span className="stat__label-full">Récord personal</span>
              <span className="stat__label-short">Récord</span>
            </span>
            <strong className="stat__value">{best}</strong>
            <span className="stat__hint">mejor racha</span>
          </article>

          <article className="stat card-3d card-3d--interactive">
            <span className="stat__label">
              <span className="stat__label-full">Velocidad</span>
              <span className="stat__label-short">Dig/min</span>
            </span>
            <strong className="stat__value">{speed ?? '—'}</strong>
            <span className="stat__hint">dígitos / min</span>
          </article>

          <article className="stat card-3d card-3d--interactive stat--rank">
            <span className="stat__label">
              <span className="stat__label-full">Precisión · Rango</span>
              <span className="stat__label-short">Rango</span>
            </span>
            <strong className="stat__value">{accuracy === null ? '—' : `${accuracy}%`}</strong>
            <span className="badge-3d badge-3d--warning stat__rank">
              {current.icon} {current.name}
              <span className="stat__rank-min">{current.min > 0 ? ` ${current.min}` : ''}</span>
            </span>
            <div className="stat__progress" aria-hidden="true">
              <div className="stat__progress-fill" style={{ width: `${progress * 100}%` }} />
            </div>
            <span className="stat__hint">
              {next ? `Siguiente: ${next.name} (${next.min})` : '¡Rango máximo!'}
            </span>
          </article>
        </div>
      )}
    </section>
  );
}
