/** Constantes de los Ajustes compartidas entre componentes. */

/** Distribuciones del panel numérico (las 9 primeras teclas; el 0 va siempre abajo en el centro). */
export const PAD_LAYOUTS = [
  {
    id: 'pc',
    label: 'Teclado de PC',
    description: '7 8 9 arriba, como el teclado numérico',
    digits: [7, 8, 9, 4, 5, 6, 1, 2, 3],
  },
  { id: 'phone', label: 'Teléfono', description: '1 2 3 arriba, como un móvil', digits: [1, 2, 3, 4, 5, 6, 7, 8, 9] },
];

export const DEFAULT_PAD_LAYOUT = PAD_LAYOUTS[0].id;

/** Límites del número de dígitos fantasma. */
export const GHOST_MIN = 1;
export const GHOST_MAX = 25;
export const DEFAULT_GHOST_COUNT = 5;
