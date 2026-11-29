import { useEffect, useRef } from 'react';
import { PI_DIGITS, TOTAL_DIGITS } from '../data/piDigits.js';
import './FailureCard.css';

/**
 * Tarjeta de fin de partida.
 * - type "fail": sin vidas en Supervivencia, muestra los 10 dígitos correctos siguientes.
 * - type "complete": se han completado los 1.000 decimales.
 */
export default function FailureCard({ type = 'fail', failInfo, maxLives = 1, streak, onRetry, onContinueFrom }) {
  const retryRef = useRef(null);

  useEffect(() => {
    retryRef.current?.focus({ preventScroll: true });
  }, []);

  if (type === 'complete') {
    return (
      <div className="failure-layer" role="dialog" aria-modal="true" aria-labelledby="end-title">
        <div className="failure card-3d failure--complete">
          <span className="badge-3d badge-3d--success">π · {TOTAL_DIGITS} decimales</span>
          <h2 id="end-title" className="failure__title">
            ¡Leyenda absoluta!
          </h2>
          <p className="failure__text">Has recorrido todos los decimales disponibles. Racha final: {streak}.</p>
          <div className="failure__actions">
            <button ref={retryRef} type="button" className="btn-3d btn-3d--primary btn-3d--lg" onClick={onRetry}>
              Empezar de nuevo
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { index, typed, expected, streak: lostStreak } = failInfo;
  const next = PI_DIGITS.slice(index, Math.min(index + 10, TOTAL_DIGITS));

  return (
    <div className="failure-layer" role="dialog" aria-modal="true" aria-labelledby="fail-title">
      <div className="failure card-3d">
        <div className="failure__head">
          <span className="badge-3d badge-3d--error">Fallo en el decimal #{index + 1}</span>
          <span className="badge-3d">Racha: {lostStreak}</span>
          {maxLives > 1 && <span className="badge-3d badge-3d--alt">Sin vidas · {maxLives} fallos</span>}
        </div>

        <h2 id="fail-title" className="failure__title">
          Escribiste <span className="failure__bad">{typed}</span>, era{' '}
          <span className="failure__good">{expected}</span>
        </h2>

        <p className="failure__text">Memoriza los próximos {next.length} dígitos antes de reintentar:</p>

        <div className="failure__digits" aria-label={`Siguientes dígitos: ${next.join(' ')}`}>
          {[next.slice(0, 5), next.slice(5, 10)].map((group, g) =>
            group.length ? (
              <div className="failure__group" key={g}>
                <span className="failure__group-label">#{index + 1 + g * 5}</span>
                <div className="failure__group-digits">
                  {group.map((d, i) => (
                    <span key={i} className={`failure__digit ${g === 0 && i === 0 ? 'is-first' : ''}`}>
                      {d}
                    </span>
                  ))}
                </div>
              </div>
            ) : null,
          )}
        </div>

        <div className="failure__actions">
          <button ref={retryRef} type="button" className="btn-3d btn-3d--primary btn-3d--lg" onClick={onRetry}>
            Reintentar <kbd>Enter</kbd>
          </button>
          <button type="button" className="btn-3d btn-3d--alt btn-3d--lg" onClick={() => onContinueFrom(index + 1)}>
            Practicar desde #{index + 1}
          </button>
        </div>
      </div>
    </div>
  );
}
