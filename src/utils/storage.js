/**
 * Acceso seguro a localStorage (modo privado, cuotas llenas o almacenamiento bloqueado
 * no deben romper la app).
 */
const PREFIX = 'pi-master:';

export const STORAGE_KEYS = {
  theme: 'theme',
  muted: 'muted',
  statsOpen: 'statsOpen',
  best: 'bestStreak',
  mode: 'mode',
  ghost: 'ghost',
  numpad: 'numpadOpen',
  ghostCount: 'ghostCount',
  padLayout: 'padLayout',
  soundStyle: 'soundStyle',
  volume: 'volume',
  freeStrict: 'freeStrict',
  survivalLives: 'survivalLives',
};

export function loadValue(key, fallback) {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveValue(key, value) {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* sin persistencia disponible: la app sigue funcionando en memoria */
  }
}
