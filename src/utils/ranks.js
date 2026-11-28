/** Rangos por número de decimales seguidos sin fallo. */
export const RANKS = [
  { min: 0, name: 'Novato', icon: '○' },
  { min: 10, name: 'Aprendiz', icon: '◆' },
  { min: 50, name: 'Calculista', icon: '▲' },
  { min: 100, name: 'Maestro', icon: '★' },
  { min: 500, name: 'Sabio', icon: '✦' },
  { min: 1000, name: 'Leyenda', icon: 'π' },
];

/** Devuelve el rango alcanzado y el siguiente objetivo. */
export function getRank(value) {
  let index = 0;
  RANKS.forEach((rank, i) => {
    if (value >= rank.min) index = i;
  });
  const current = RANKS[index];
  const next = RANKS[index + 1] ?? null;
  const progress = next ? (value - current.min) / (next.min - current.min) : 1;
  return { current, next, progress: Math.max(0, Math.min(1, progress)) };
}
