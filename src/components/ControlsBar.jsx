import { useEffect, useState } from 'react';
import { TOTAL_DIGITS } from '../data/piDigits.js';
import { LIVES_MAX, LIVES_MIN, MODES } from '../hooks/usePiTrainer.js';
import { IconBulb, IconGhost, IconHeart, IconLock, IconRestart } from './Icons.jsx';
import './ControlsBar.css';

/**
 * Barra de controles: modo, validación estricta (Libre), vidas (Supervivencia), dígitos
 * fantasma, salto a #N, pista y reinicio.
 */
export default function ControlsBar({
  mode,
  onModeChange,
  strict,
  onToggleStrict,
  lives,
  maxLives,
  onLivesChange,
  ghost,
  ghostCount,
  onToggleGhost,
  onJump,
  onHint,
  onRestart,
  compact,
}) {
  const [target, setTarget] = useState('');
  const [livesDraft, setLivesDraft] = useState(String(maxLives));

  useEffect(() => setLivesDraft(String(maxLives)), [maxLives]);

  /** Aplica el número de vidas escrito (al pulsar Enter o salir del campo). */
  const commitLives = () => {
    const n = Number.parseInt(livesDraft, 10);
    if (Number.isNaN(n)) {
      setLivesDraft(String(maxLives));
      return;
    }
    const clamped = Math.max(LIVES_MIN, Math.min(LIVES_MAX, n));
    setLivesDraft(String(clamped));
    if (clamped !== maxLives) onLivesChange(clamped);
  };

  const submit = (e) => {
    e.preventDefault();
    const n = Number.parseInt(target, 10);
    if (Number.isNaN(n)) return;
    onJump(Math.max(1, Math.min(TOTAL_DIGITS, n)));
    setTarget('');
    // Cierra el teclado virtual que se abrió al escribir el número.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  };

  return (
    <div className="controls" role="toolbar" aria-label="Controles de práctica">
      <div className="controls__segment" role="radiogroup" aria-label="Modo de práctica">
        <button
          type="button"
          role="radio"
          aria-checked={mode === MODES.free}
          className={`btn-3d btn-3d--sm ${mode === MODES.free ? 'btn-3d--primary' : ''}`}
          onClick={() => onModeChange(MODES.free)}
          title="Marca los fallos pero puedes seguir"
        >
          Libre
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={mode === MODES.survival}
          className={`btn-3d btn-3d--sm ${mode === MODES.survival ? 'btn-3d--primary' : ''}`}
          onClick={() => onModeChange(MODES.survival)}
          title="Cada fallo resta una vida; sin vidas, la partida termina"
        >
          Supervivencia
        </button>
      </div>

      {mode === MODES.free && (
        <button
          type="button"
          className="btn-3d btn-3d--sm"
          aria-pressed={strict}
          onClick={onToggleStrict}
          title={
            strict
              ? 'Estricto: un dígito incorrecto no se introduce; no avanzas hasta acertar. Pulsa para desactivar'
              : 'Estricto desactivado: los fallos se marcan y se avanza. Pulsa para activar'
          }
        >
          <IconLock />
          <span className="controls__long">Estricto</span> {strict ? 'ON' : 'OFF'}
        </button>
      )}

      {mode === MODES.survival && (
        <form
          className="controls__lives"
          onSubmit={(e) => {
            e.preventDefault();
            commitLives();
            if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
          }}
          title="Vidas: fallos permitidos antes de tener que reiniciar. Cambiarlas reinicia la partida"
        >
          <span
            key={lives}
            className={`badge-3d controls__lives-left ${lives <= 1 ? 'badge-3d--error' : 'badge-3d--alt'} ${
              lives < maxLives ? 'is-lost' : ''
            }`}
            aria-live="polite"
            aria-label={`Te quedan ${lives} de ${maxLives} vidas`}
          >
            <IconHeart />
            {lives}
          </span>
          <label htmlFor="lives-input" className="controls__jump-label">
            <span className="controls__long">Vidas</span> /
          </label>
          <input
            id="lives-input"
            className="input-3d controls__jump-input controls__lives-input"
            type="number"
            inputMode="numeric"
            min={LIVES_MIN}
            max={LIVES_MAX}
            value={livesDraft}
            onChange={(e) => setLivesDraft(e.target.value.replace(/\D/g, '').slice(0, 2))}
            onBlur={commitLives}
          />
        </form>
      )}

      <button
        type="button"
        className="btn-3d btn-3d--sm"
        aria-pressed={ghost}
        onClick={onToggleGhost}
        title={`Previsualizar los próximos ${ghostCount} dígitos (ajustable en Ajustes). Atajo: F`}
      >
        <IconGhost />
        <span className="controls__long">Fantasma</span> +{ghostCount} <kbd>F</kbd>
      </button>

      <form className="controls__jump" onSubmit={submit}>
        <label htmlFor="jump-input" className="controls__jump-label">
          Ir a #
        </label>
        <input
          id="jump-input"
          className="input-3d controls__jump-input"
          type="number"
          inputMode="numeric"
          min={1}
          max={TOTAL_DIGITS}
          placeholder="50"
          value={target}
          onChange={(e) => setTarget(e.target.value.replace(/\D/g, '').slice(0, 4))}
        />
        <button type="submit" className="btn-3d btn-3d--sm btn-3d--secondary">
          Ir
        </button>
      </form>

      {!compact && (
        <div className="controls__end">
          <button type="button" className="btn-3d btn-3d--sm btn-3d--warning" onClick={onHint} title="Atajo: H">
            <IconBulb />
            Pista +1 <kbd>H</kbd>
          </button>
          <button type="button" className="btn-3d btn-3d--sm" onClick={onRestart} title="Atajo: R">
            <IconRestart />
            Reiniciar <kbd>R</kbd>
          </button>
        </div>
      )}
    </div>
  );
}
