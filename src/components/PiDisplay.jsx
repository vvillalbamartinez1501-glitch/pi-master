import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import { PI_DIGITS, TOTAL_DIGITS } from '../data/piDigits.js';
import './PiDisplay.css';

const CHUNK = 5;
const GHOST_COUNT = 5;

/**
 * Visor de π: "3." fijo + decimales agrupados en bloques de 5,
 * con cursor activo centrado automáticamente y dígitos fantasma opcionales.
 */
function PiDisplay({ pos, startPos, marks, ghost, status, lastError, children }) {
  const scrollRef = useRef(null);
  const cursorRef = useRef(null);
  const isFinished = status === 'complete';

  const visibleEnd = Math.min(TOTAL_DIGITS, isFinished ? TOTAL_DIGITS : pos + 1 + (ghost ? GHOST_COUNT : 0));

  const chunks = useMemo(() => {
    const list = [];
    for (let start = 0; start < visibleEnd; start += CHUNK) {
      const cells = [];
      for (let i = start; i < Math.min(start + CHUNK, visibleEnd); i += 1) {
        let kind;
        if (i < startPos) kind = 'pre';
        else if (i < pos) kind = marks[i] ?? 'ok';
        else if (i === pos && !isFinished) kind = 'cursor';
        else kind = 'ghost';
        cells.push({ i, kind, digit: PI_DIGITS[i] });
      }
      list.push({ start, cells });
    }
    return list;
  }, [visibleEnd, startPos, pos, marks, isFinished]);

  // Mantiene el cursor centrado en el visor con desplazamiento suave.
  useLayoutEffect(() => {
    const box = scrollRef.current;
    if (!box) return;
    const target = cursorRef.current;
    let top;
    if (target) {
      top = target.offsetTop - box.clientHeight / 2 + target.offsetHeight / 2;
    } else {
      top = box.scrollHeight;
    }
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    box.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
  }, [pos, startPos, ghost, isFinished]);

  const shakeKey = lastError ? lastError.at : 'still';

  return (
    <section className="pi-display card-3d" aria-label="Visor de π">
      <div className="pi-display__meta">
        <span className="badge-3d badge-3d--secondary">
          Decimal #{Math.min(pos + 1, TOTAL_DIGITS)} / {TOTAL_DIGITS}
        </span>
        {startPos > 0 && <span className="badge-3d badge-3d--alt">Desde #{startPos + 1}</span>}
        {ghost && <span className="badge-3d badge-3d--alt">Fantasma +5</span>}
      </div>

      <div className="pi-display__scroll" ref={scrollRef}>
        <div key={shakeKey} className={`pi-display__digits ${lastError ? 'is-shaking' : ''}`}>
          <span className="pi-display__integer">3.</span>
          {chunks.map((chunk) => (
            <span className="pi-chunk" key={chunk.start}>
              {chunk.cells.map((cell) => (
                <span
                  key={cell.i}
                  ref={cell.kind === 'cursor' ? cursorRef : undefined}
                  className={`pi-digit pi-digit--${cell.kind}`}
                  data-index={cell.i + 1}
                  aria-hidden={cell.kind === 'ghost' || cell.kind === 'cursor'}
                >
                  {cell.kind === 'cursor' ? '' : cell.digit}
                </span>
              ))}
            </span>
          ))}
        </div>
        {pos === startPos && status === 'idle' && (
          <p className="pi-display__hello">
            Escribe el decimal #{startPos + 1} para empezar
            <span className="pi-display__hello-keys"> · teclado 0–9 · H = pista</span>
          </p>
        )}
      </div>

      {children}
    </section>
  );
}

export default memo(PiDisplay);
