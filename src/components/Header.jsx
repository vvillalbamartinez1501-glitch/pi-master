import { IconBook, IconKeypad, IconMute, IconSound } from './Icons.jsx';
import './Header.css';

/**
 * Barra superior: logotipo, selector de variante azul, estudio, teclado táctil y sonido.
 */
export default function Header({
  themes,
  theme,
  onThemeChange,
  muted,
  onToggleMute,
  numpadOpen,
  onToggleNumpad,
  onOpenStudy,
}) {
  return (
    <header className="header card-3d">
      <div className="header__brand">
        <span className="header__logo" aria-hidden="true">
          π
        </span>
        <h1 className="header__title">
          pi<span>master</span>
        </h1>
      </div>

      <div className="header__actions">
        <div className="header__themes" role="radiogroup" aria-label="Variante de color">
          {themes.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={theme === t.id}
              title={t.label}
              className={`theme-chip ${theme === t.id ? 'is-active' : ''}`}
              onClick={() => onThemeChange(t.id)}
            >
              <span className="theme-chip__swatch" style={{ background: t.swatch }} aria-hidden="true" />
              <span className="theme-chip__label">{t.label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn-3d btn-3d--alt header__btn"
          onClick={onOpenStudy}
          title="Modo Estudio (chuleta)"
        >
          <IconBook />
          <span className="header__btn-label">Estudio</span>
        </button>

        <button
          type="button"
          className="btn-3d header__btn"
          aria-pressed={numpadOpen}
          onClick={onToggleNumpad}
          title={numpadOpen ? 'Ocultar teclado táctil' : 'Mostrar teclado táctil'}
        >
          <IconKeypad />
          <span className="header__btn-label">Teclado</span>
        </button>

        <button
          type="button"
          className={`btn-3d btn-3d--icon ${muted ? 'btn-3d--error' : 'btn-3d--primary'}`}
          onClick={onToggleMute}
          aria-label={muted ? 'Activar sonido' : 'Silenciar'}
          title={muted ? 'Activar sonido' : 'Silenciar'}
        >
          {muted ? <IconMute /> : <IconSound />}
        </button>
      </div>
    </header>
  );
}
