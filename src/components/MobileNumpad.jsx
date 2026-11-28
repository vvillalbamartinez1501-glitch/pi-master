import { useState } from 'react';
import { IconBulb, IconRestart } from './Icons.jsx';
import './MobileNumpad.css';

/**
 * Tecla del panel. Usa onPointerDown para responder al instante (sin el retraso
 * de 300 ms del click en móviles) y la clase .is-pressed para que la física
 * :active se vea también en pantallas táctiles.
 */
function PadKey({ children, onPress, className = '', ariaLabel, disabled = false }) {
  const [pressed, setPressed] = useState(false);
  const release = () => setPressed(false);

  return (
    <button
      type="button"
      className={`btn-3d pad-key ${className} ${pressed ? 'is-pressed' : ''}`}
      aria-label={ariaLabel}
      disabled={disabled}
      onPointerDown={(e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault(); // evita foco, selección de texto y zoom por doble toque
        setPressed(true);
        onPress();
      }}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onClick={(e) => {
        // Activación por teclado (Enter/Espacio) para accesibilidad: detail === 0
        if (e.detail === 0) onPress();
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </button>
  );
}

const DIGIT_ROWS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export default function MobileNumpad({ onDigit, onHint, onRestart, locked }) {
  return (
    <nav className="numpad card-3d" aria-label="Teclado numérico">
      <div className="numpad__grid">
        {DIGIT_ROWS.map((d) => (
          <PadKey key={d} onPress={() => onDigit(d)} disabled={locked} ariaLabel={`Dígito ${d}`}>
            {d}
          </PadKey>
        ))}
        <PadKey
          className="btn-3d--warning pad-key--action"
          onPress={onHint}
          disabled={locked}
          ariaLabel="Pista: rellenar el siguiente dígito"
        >
          <IconBulb />
          <span>+1</span>
        </PadKey>
        <PadKey onPress={() => onDigit(0)} disabled={locked} ariaLabel="Dígito 0">
          0
        </PadKey>
        <PadKey className="btn-3d--secondary pad-key--action" onPress={onRestart} ariaLabel="Reiniciar">
          <IconRestart />
          <span className="pad-key__text">Reiniciar</span>
        </PadKey>
      </div>
    </nav>
  );
}
