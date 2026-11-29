import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import { PI_DIGITS, TOTAL_DIGITS } from '../data/piDigits.js';
import './PiDisplay.css';

const CHUNK = 5;

/**
 * Bloque de 5 dígitos. `kinds` es una cadena ("ok,ok,cursor,ghost,ghost") para que
 * memo sólo vuelva a pintar los bloques que cambian en cada pulsación.
 */
const PiChunk = memo(function PiChunk({ start, kinds, cursorRef }) {
  return (
    <span className="pi-chunk">
      {kinds.split(',').map((kind, k) => {
        const i = start + k;
        return (
          <span
            key={i}
            ref={kind === 'cursor' ? cursorRef : undefined}
            className={`pi-digit pi-digit--${kind}`}
            data-index={i + 1}
            aria-hidden={kind === 'ghost' || kind === 'cursor'}
          >
            {kind === 'cursor' ? '' : PI_DIGITS[i]}
          </span>
        );
      })}
    </span>
  );
});

/**
 * Visor de π: "3." fijo + decimales agrupados en bloques de 5,
 * con cursor activo centrado automáticamente y dígitos fantasma opcionales.
 */
function PiDisplay({ pos, startPos, marks, ghost, ghostCount = 5, status, lastError, recordEligible, children }) {
  const scrollRef = useRef(null);
  const cursorRef = useRef(null);
  const isFinished = status === 'complete';

  const visibleEnd = Math.min(TOTAL_DIGITS, isFinished ? TOTAL_DIGITS : pos + 1 + (ghost ? ghostCount : 0));

  const chunks = useMemo(() => {
    const list = [];
    for (let start = 0; start < visibleEnd; start += CHUNK) {
      const kinds = [];
      for (let i = start; i < Math.min(start + CHUNK, visibleEnd); i += 1) {
        if (i < startPos) kinds.push('pre');
        else if (i < pos) kinds.push(marks[i] ?? 'ok');
        else if (i === pos && !isFinished) kinds.push('cursor');
        else kinds.push('ghost');
      }
      list.push({ start, kinds: kinds.join(',') });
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
  }, [pos, startPos, ghost, ghostCount, isFinished]);

  const shakeKey = lastError ? lastError.at : 'still';

  return (
    <section className="pi-display card-3d" aria-label="Visor de π">
      <div className="pi-display__meta">
        <span className="badge-3d badge-3d--secondary">
          Decimal #{Math.min(pos + 1, TOTAL_DIGITS)} / {TOTAL_DIGITS}
        </span>
        {startPos > 0 && <span className="badge-3d badge-3d--alt">Desde #{startPos + 1}</span>}
        {ghost && <span className="badge-3d badge-3d--alt">Fantasma +{ghostCount}</span>}
        {!recordEligible && (
          <span
            className="badge-3d badge-3d--warning"
            title="El récord cuenta desde el decimal #1, sin pistas ni fantasma (y en Supervivencia, sin fallos)"
          >
            No cuenta para el récord
          </span>
        )}
      </div>

      <div className="pi-display__scroll" ref={scrollRef}>
        <div key={shakeKey} className={`pi-display__digits ${lastError ? 'is-shaking' : ''}`}>
          <span className="pi-display__integer">3.</span>
          {chunks.map((chunk) => (
            <PiChunk key={chunk.start} start={chunk.start} kinds={chunk.kinds} cursorRef={cursorRef} />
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
