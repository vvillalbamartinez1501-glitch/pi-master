import { IconBook, IconKeypad, IconMute, IconSettings, IconSound } from './Icons.jsx';
import './Header.css';

/**
 * Barra superior: logotipo, estudio, teclado táctil, sonido y ajustes.
 */
export default function Header({ muted, onToggleMute, numpadOpen, onToggleNumpad, onOpenStudy, onOpenSettings }) {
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

        <button
          type="button"
          className="btn-3d btn-3d--secondary header__btn"
          onClick={onOpenSettings}
          title="Ajustes: color, teclado, fantasma y sonido"
        >
          <IconSettings />
          <span className="header__btn-label">Ajustes</span>
        </button>
      </div>
    </header>
  );
}
