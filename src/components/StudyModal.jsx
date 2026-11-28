import { useEffect, useMemo, useRef, useState } from 'react';
import { PI_DIGITS, TOTAL_DIGITS } from '../data/piDigits.js';
import { IconClose, IconPlay } from './Icons.jsx';
import './StudyModal.css';

const ROW = 25; // 5 bloques de 5
const SECTION = 250; // 10 filas por tramo
const SECTIONS = Array.from({ length: Math.ceil(TOTAL_DIGITS / SECTION) }, (_, i) => ({
  from: i * SECTION,
  to: Math.min((i + 1) * SECTION, TOTAL_DIGITS),
}));

/**
 * Modo Estudio (chuleta): los 1.000 decimales en filas de 5 bloques × 5 dígitos.
 */
export default function StudyModal({ onClose, currentPos, onPracticeFrom }) {
  const [section, setSection] = useState(() => Math.min(SECTIONS.length - 1, Math.floor(currentPos / SECTION)));
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const rows = useMemo(() => {
    const { from, to } = SECTIONS[section];
    const list = [];
    for (let start = from; start < to; start += ROW) {
      const blocks = [];
      for (let b = start; b < Math.min(start + ROW, to); b += 5) {
        blocks.push({ start: b, digits: PI_DIGITS.slice(b, Math.min(b + 5, to)) });
      }
      list.push({ start, blocks });
    }
    return list;
  }, [section]);

  return (
    <div className="study-layer" role="dialog" aria-modal="true" aria-labelledby="study-title">
      <div className="study card-3d">
        <header className="study__head">
          <div>
            <h2 id="study-title" className="study__title">
              Modo Estudio
            </h2>
            <p className="study__subtitle">Filas de 25 decimales · bloques de 5 · 3.14159…</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="btn-3d btn-3d--icon btn-3d--error"
            aria-label="Cerrar estudio"
            onClick={onClose}
          >
            <IconClose />
          </button>
        </header>

        <div className="study__tabs" role="tablist" aria-label="Tramos">
          {SECTIONS.map((s, i) => (
            <button
              key={s.from}
              type="button"
              role="tab"
              aria-selected={section === i}
              className={`btn-3d btn-3d--sm ${section === i ? 'btn-3d--primary' : ''}`}
              onClick={() => setSection(i)}
            >
              {s.from + 1}–{s.to}
            </button>
          ))}
        </div>

        <hr className="divider-3d" />

        <div className="study__rows" role="tabpanel">
          {rows.map((row) => (
            <div className="study-row" key={row.start}>
              <span className="badge-3d study-row__label">#{row.start + 1}</span>
              <div className="study-row__blocks">
                {row.blocks.map((block) => (
                  <span className="study-block" key={block.start}>
                    {block.digits.map((d, i) => {
                      const index = block.start + i;
                      return (
                        <span key={index} className={index === currentPos ? 'is-current' : undefined}>
                          {d}
                        </span>
                      );
                    })}
                  </span>
                ))}
              </div>
              <button
                type="button"
                className="btn-3d btn-3d--sm btn-3d--alt study-row__go"
                onClick={() => onPracticeFrom(row.start + 1)}
                title={`Practicar desde el decimal #${row.start + 1}`}
              >
                <IconPlay />
                <span className="study-row__go-label">Practicar</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
