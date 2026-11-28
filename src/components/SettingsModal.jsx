import { useEffect, useRef } from 'react';
import { SOUND_STYLES, soundEngine } from '../utils/soundEngine.js';
import { GHOST_MAX, GHOST_MIN, PAD_LAYOUTS } from '../utils/settings.js';
import { IconClose, IconMute, IconSound } from './Icons.jsx';
import './SettingsModal.css';

/** Fila de opciones exclusivas con aspecto de tarjeta pulsable. */
function OptionGrid({ label, options, value, onChange, renderExtra }) {
  return (
    <div className="settings__options" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          className={`settings-option ${value === o.id ? 'is-active' : ''}`}
          onClick={() => onChange(o.id)}
        >
          {renderExtra?.(o)}
          <span className="settings-option__text">
            <strong>{o.label}</strong>
            {o.description && <small>{o.description}</small>}
          </span>
        </button>
      ))}
    </div>
  );
}

/**
 * Panel de Ajustes: color, distribución del teclado, dígitos fantasma y sonido.
 */
export default function SettingsModal({
  onClose,
  themes,
  theme,
  onThemeChange,
  padLayout,
  onPadLayoutChange,
  ghostCount,
  onGhostCountChange,
  muted,
  onToggleMute,
  soundStyle,
  onSoundStyleChange,
  volume,
  onVolumeChange,
}) {
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  /** Muestra del estilo: tres "dígitos" de π seguidos. */
  const preview = (styleId) => {
    if (muted) return;
    soundEngine.setStyle(styleId);
    [1, 4, 1].forEach((d, i) => window.setTimeout(() => soundEngine.playDigit(d), i * 130));
  };

  const clampGhost = (n) => Math.max(GHOST_MIN, Math.min(GHOST_MAX, Math.round(Number(n) || GHOST_MIN)));

  return (
    <div
      className="settings-layer"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="settings card-3d">
        <header className="settings__head">
          <div>
            <h2 id="settings-title" className="settings__title">
              Ajustes
            </h2>
            <p className="settings__subtitle">Personaliza Pi Master a tu gusto · se guarda automáticamente</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="btn-3d btn-3d--icon btn-3d--error"
            aria-label="Cerrar ajustes"
            onClick={onClose}
          >
            <IconClose />
          </button>
        </header>

        <div className="settings__body">
          <section className="settings__section">
            <h3>Color</h3>
            <OptionGrid
              label="Variante de color"
              options={themes}
              value={theme}
              onChange={onThemeChange}
              renderExtra={(t) => (
                <span className="settings-option__swatch" style={{ background: t.swatch }} aria-hidden="true" />
              )}
            />
          </section>

          <section className="settings__section">
            <h3>Teclado numérico</h3>
            <OptionGrid
              label="Distribución del teclado"
              options={PAD_LAYOUTS}
              value={padLayout}
              onChange={onPadLayoutChange}
              renderExtra={(l) => (
                <span className="settings-option__pad" aria-hidden="true">
                  {l.digits.slice(0, 3).join('')}
                  <br />
                  {l.digits.slice(3, 6).join('')}
                  <br />
                  {l.digits.slice(6, 9).join('')}
                </span>
              )}
            />
          </section>

          <section className="settings__section">
            <h3>Dígitos fantasma</h3>
            <p className="settings__help">Cuántos decimales se previsualizan al activar el botón Fantasma.</p>
            <div className="settings__stepper">
              <button
                type="button"
                className="btn-3d btn-3d--icon"
                aria-label="Menos dígitos fantasma"
                disabled={ghostCount <= GHOST_MIN}
                onClick={() => onGhostCountChange(clampGhost(ghostCount - 1))}
              >
                −
              </button>
              <input
                type="range"
                className="settings__range"
                min={GHOST_MIN}
                max={GHOST_MAX}
                value={ghostCount}
                aria-label="Número de dígitos fantasma"
                onChange={(e) => onGhostCountChange(clampGhost(e.target.value))}
              />
              <button
                type="button"
                className="btn-3d btn-3d--icon"
                aria-label="Más dígitos fantasma"
                disabled={ghostCount >= GHOST_MAX}
                onClick={() => onGhostCountChange(clampGhost(ghostCount + 1))}
              >
                +
              </button>
              <span className="badge-3d badge-3d--alt settings__value">+{ghostCount}</span>
            </div>
          </section>

          <section className="settings__section">
            <div className="settings__section-head">
              <h3>Sonido</h3>
              <button
                type="button"
                className={`btn-3d btn-3d--sm ${muted ? 'btn-3d--error' : 'btn-3d--primary'}`}
                aria-pressed={!muted}
                onClick={onToggleMute}
              >
                {muted ? <IconMute /> : <IconSound />}
                {muted ? 'Silenciado' : 'Activado'}
              </button>
            </div>
            <p className="settings__help">Toca un estilo para elegirlo y escuchar una muestra.</p>
            <OptionGrid
              label="Estilo de sonido"
              options={SOUND_STYLES}
              value={soundStyle}
              onChange={(id) => {
                onSoundStyleChange(id);
                preview(id);
              }}
            />
            <label className="settings__stepper">
              <span className="settings__label">Volumen</span>
              <input
                type="range"
                className="settings__range"
                min={0}
                max={100}
                value={Math.round(volume * 100)}
                disabled={muted}
                onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
                onPointerUp={() => preview(soundStyle)}
                onKeyUp={() => preview(soundStyle)}
              />
              <span className="badge-3d settings__value">{Math.round(volume * 100)}%</span>
            </label>
          </section>
        </div>
      </div>
    </div>
  );
}
