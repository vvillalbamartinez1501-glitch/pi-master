import { useState } from 'react';
import { IconBulb, IconRestart } from './Icons.jsx';
import { DEFAULT_PAD_LAYOUT, PAD_LAYOUTS } from '../utils/settings.js';
import './MobileNumpad.css';

/**
 * Tecla del panel. Usa onPointerDown para responder al instante (sin el retraso
 * de 300 ms del click en móviles) y la clase .is-pressed para que la física
 * :active se vea también en pantallas táctiles.
 */
function PadKey({ children, onPress, className = '', ariaLabel }) {
  const [pressed, setPressed] = useState(false);
  const release = () => setPressed(false);

  return (
    <button
      type="button"
      className={`btn-3d pad-key ${className} ${pressed ? 'is-pressed' : ''}`}
      aria-label={ariaLabel}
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

export default function MobileNumpad({ layout = DEFAULT_PAD_LAYOUT, onDigit, onHint, onRestart }) {
  const digits = (PAD_LAYOUTS.find((l) => l.id === layout) ?? PAD_LAYOUTS[0]).digits;
  return (
    <nav className="numpad card-3d" aria-label="Teclado numérico">
      <div className="numpad__grid">
        {digits.map((d) => (
          <PadKey key={d} onPress={() => onDigit(d)} ariaLabel={`Dígito ${d}`}>
            {d}
          </PadKey>
        ))}
        <PadKey
          className="btn-3d--warning pad-key--action"
          onPress={onHint}

          ariaLabel="Pista: rellenar el siguiente dígito"
        >
          <IconBulb />
          <span>+1</span>
        </PadKey>
        <PadKey onPress={() => onDigit(0)} ariaLabel="Dígito 0">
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
