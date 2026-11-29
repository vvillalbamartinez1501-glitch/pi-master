import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { soundEngine } from '../utils/soundEngine.js';
import { loadValue, saveValue, STORAGE_KEYS } from '../utils/storage.js';
import {
  MODES,
  DEFAULT_LIVES,
  clampLives,
  createRun,
  reducer,
  isRecordEligible,
  getSoundCues,
} from './trainerEngine.js';

export { MODES, LIVES_MAX, LIVES_MIN } from './trainerEngine.js';

const SOUND_ACTIONS = {
  digit: (digit) => {
    soundEngine.playDigit(digit);
    soundEngine.hapticTap();
  },
  error: () => {
    soundEngine.playError();
    soundEngine.hapticError();
  },
  hint: () => {
    soundEngine.playHint();
    soundEngine.hapticHint();
  },
  milestone: () => soundEngine.playMilestone(),
  record: () => soundEngine.playMilestone(),
  victory: () => soundEngine.playVictory(),
};

/**
 * Hook de React sobre el motor puro de trainerEngine.js: persistencia del modo y del
 * récord, reloj para la velocidad y efectos de sonido/vibración.
 */
export function usePiTrainer() {
  const [best, setBest] = useState(() => loadValue(STORAGE_KEYS.best, 0));
  const [state, dispatch] = useReducer(reducer, undefined, () =>
    createRun({
      startPos: 0,
      mode: loadValue(STORAGE_KEYS.mode, MODES.free),
      strict: loadValue(STORAGE_KEYS.freeStrict, true) !== false,
      lives: clampLives(loadValue(STORAGE_KEYS.survivalLives, DEFAULT_LIVES)),
      ghost: loadValue(STORAGE_KEYS.ghost, false) === true,
    }),
  );
  const [now, setNow] = useState(() => Date.now());

  // stateRef se adelanta al render: así dos pulsaciones seguidas ven el estado correcto.
  const stateRef = useRef(state);
  stateRef.current = state;
  const bestRef = useRef(best);
  bestRef.current = best;
  // Récord vigente al empezar la partida: el arpegio suena al superarlo por primera vez.
  const recordTarget = useRef(best);

  // Reloj para la velocidad en tiempo real.
  useEffect(() => {
    if (state.status !== 'playing') return undefined;
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [state.status]);

  /**
   * Aplica una acción: calcula el siguiente estado una sola vez para sonido, récord y reducer.
   * El récord se actualiza aquí (no en un efecto) para no perder rachas cuando React agrupa
   * varias pulsaciones en un mismo render.
   */
  const apply = useCallback((action) => {
    const prev = stateRef.current;
    const next = reducer(prev, action);
    if (next === prev) return;
    stateRef.current = next;
    getSoundCues(prev, next, recordTarget.current).forEach(({ cue, digit }) => SOUND_ACTIONS[cue](digit));
    // Récord personal persistente: sólo cuentan las partidas válidas (ver isRecordEligible).
    if (isRecordEligible(next) && next.streak > bestRef.current) {
      bestRef.current = next.streak;
      setBest(next.streak);
      saveValue(STORAGE_KEYS.best, next.streak);
    }
    setNow(action.now);
    dispatch(action);
  }, []);

  const input = useCallback((digit) => apply({ type: 'INPUT', digit, now: Date.now() }), [apply]);
  const hint = useCallback(() => apply({ type: 'HINT', now: Date.now() }), [apply]);

  const restart = useCallback((patch) => {
    recordTarget.current = bestRef.current;
    const action = { type: 'RESET', ...patch };
    stateRef.current = reducer(stateRef.current, action);
    dispatch(action);
  }, []);

  const reset = useCallback((startPos) => restart({ startPos }), [restart]);

  /** Salta al decimal #n (1-based). */
  const jumpTo = useCallback((n) => restart({ startPos: n - 1 }), [restart]);

  const setMode = useCallback(
    (mode) => {
      saveValue(STORAGE_KEYS.mode, mode);
      restart({ mode });
    },
    [restart],
  );

  /** Modo Libre estricto: cambia en caliente, sin reiniciar la partida. */
  const setStrict = useCallback((strict) => {
    saveValue(STORAGE_KEYS.freeStrict, strict);
    const action = { type: 'SET_STRICT', strict };
    stateRef.current = reducer(stateRef.current, action);
    dispatch(action);
  }, []);

  /** Dígitos fantasma: mostrarlos anula el récord de la partida en curso. */
  const setGhost = useCallback((ghost) => {
    saveValue(STORAGE_KEYS.ghost, ghost);
    const action = { type: 'SET_GHOST', ghost };
    stateRef.current = reducer(stateRef.current, action);
    dispatch(action);
  }, []);

  /** Vidas de Supervivencia: cambiar las reglas reinicia la partida. */
  const setLives = useCallback(
    (n) => {
      const lives = clampLives(n);
      saveValue(STORAGE_KEYS.survivalLives, lives);
      restart({ lives });
    },
    [restart],
  );

  // Métricas derivadas
  const clockEnd = state.endTime ?? now;
  const elapsedMs = state.startTime ? Math.max(0, clockEnd - state.startTime) : 0;
  const speed = elapsedMs >= 3000 ? Math.round((state.correct / elapsedMs) * 60000) : null;
  const attempts = state.correct + state.errors;
  const accuracy = attempts > 0 ? Math.round((state.correct / attempts) * 1000) / 10 : null;

  return {
    ...state,
    best,
    recordEligible: isRecordEligible(state),
    speed,
    accuracy,
    elapsedMs,
    input,
    hint,
    reset,
    jumpTo,
    setMode,
    setStrict,
    setGhost,
    setLives,
  };
}
