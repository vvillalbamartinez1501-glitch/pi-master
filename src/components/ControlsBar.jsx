import { useState } from 'react';
import { TOTAL_DIGITS } from '../data/piDigits.js';
import { MODES } from '../hooks/usePiTrainer.js';
import { IconBulb, IconGhost, IconLock, IconRestart } from './Icons.jsx';
import './ControlsBar.css';

/**
 * Barra de controles: modo, validación estricta (Libre), dígitos fantasma, salto a #N,
 * pista y reinicio.
 */
export default function ControlsBar({
  mode,
  onModeChange,
  strict,
  onToggleStrict,
  ghost,
  ghostCount,
  onToggleGhost,
  onJump,
  onHint,
  onRestart,
  compact,
}) {
  const [target, setTarget] = useState('');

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
          title="Un fallo termina la partida"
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

      <button
        type="button"
        className="btn-3d btn-3d--sm"
        aria-pressed={ghost}
        onClick={onToggleGhost}
        title={`Previsualizar los próximos ${ghostCount} dígitos (ajustable en Ajustes)`}
      >
        <IconGhost />
        <span className="controls__long">Fantasma</span> +{ghostCount}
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
          <button type="button" className="btn-3d btn-3d--sm" onClick={onRestart}>
            <IconRestart />
            Reiniciar
          </button>
        </div>
      )}
    </div>
  );
}
