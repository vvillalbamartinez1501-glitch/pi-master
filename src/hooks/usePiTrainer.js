import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { PI_DIGITS, TOTAL_DIGITS } from '../data/piDigits.js';
import { soundEngine } from '../utils/soundEngine.js';
import { loadValue, saveValue, STORAGE_KEYS } from '../utils/storage.js';

/**
 * Motor del entrenamiento.
 *
 * Índices: 0 = primer decimal (el "1" de 3.14...). La UI muestra #índice+1.
 * marks[i]: 'ok' | 'err' | 'hint' para cada decimal ya respondido en la partida.
 */

export const MODES = {
  survival: 'survival',
  free: 'free',
};

function createRun(startPos) {
  return {
    startPos,
    pos: startPos,
    marks: {},
    streak: 0,
    maxStreak: 0,
    correct: 0,
    errors: 0,
    hints: 0,
    status: 'idle', // idle | playing | failed | complete
    failInfo: null,
    startTime: null,
    endTime: null,
    lastError: null, // { index, at } para animar el fallo en modo libre
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'INPUT': {
      if (state.status === 'failed' || state.status === 'complete') return state;
      const { digit, now } = action;
      const index = state.pos;
      const expected = PI_DIGITS[index];
      const startTime = state.startTime ?? now;

      if (digit === expected) {
        const streak = state.streak + 1;
        const pos = index + 1;
        const done = pos >= TOTAL_DIGITS;
        return {
          ...state,
          pos,
          marks: { ...state.marks, [index]: 'ok' },
          streak,
          maxStreak: Math.max(state.maxStreak, streak),
          correct: state.correct + 1,
          status: done ? 'complete' : 'playing',
          startTime,
          endTime: done ? now : null,
        };
      }

      if (action.mode === MODES.survival) {
        return {
          ...state,
          errors: state.errors + 1,
          status: 'failed',
          startTime,
          endTime: now,
          failInfo: { index, typed: digit, expected, streak: state.streak },
          streak: 0,
        };
      }

      // Práctica libre: se marca el fallo y se avanza mostrando el dígito correcto.
      const pos = index + 1;
      const done = pos >= TOTAL_DIGITS;
      return {
        ...state,
        pos,
        marks: { ...state.marks, [index]: 'err' },
        errors: state.errors + 1,
        streak: 0,
        status: done ? 'complete' : 'playing',
        startTime,
        endTime: done ? now : null,
        lastError: { index, at: now },
      };
    }

    case 'HINT': {
      if (state.status === 'failed' || state.status === 'complete') return state;
      const index = state.pos;
      const pos = index + 1;
      const done = pos >= TOTAL_DIGITS;
      // La pista no rompe la racha, pero tampoco la incrementa.
      return {
        ...state,
        pos,
        marks: { ...state.marks, [index]: 'hint' },
        hints: state.hints + 1,
        status: done ? 'complete' : 'playing',
        startTime: state.startTime ?? action.now,
        endTime: done ? action.now : null,
      };
    }

    case 'RESET':
      return createRun(action.startPos ?? state.startPos);

    default:
      return state;
  }
}

export function usePiTrainer() {
  const [mode, setModeState] = useState(() => loadValue(STORAGE_KEYS.mode, MODES.survival));
  const [best, setBest] = useState(() => loadValue(STORAGE_KEYS.best, 0));
  const [state, dispatch] = useReducer(reducer, 0, createRun);
  const [now, setNow] = useState(() => Date.now());

  const stateRef = useRef(state);
  stateRef.current = state;
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const bestRef = useRef(best);
  bestRef.current = best;
  const recordAnnounced = useRef(false);

  // Reloj para la velocidad en tiempo real.
  useEffect(() => {
    if (state.status !== 'playing') return undefined;
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [state.status]);

  // Récord personal persistente.
  useEffect(() => {
    if (state.streak > best) {
      setBest(state.streak);
      saveValue(STORAGE_KEYS.best, state.streak);
    }
  }, [state.streak, best]);

  const input = useCallback((digit) => {
    const s = stateRef.current;
    if (s.status === 'failed' || s.status === 'complete') return;
    const expected = PI_DIGITS[s.pos];
    const t = Date.now();

    if (digit === expected) {
      const newStreak = s.streak + 1;
      soundEngine.playDigit(digit);
      soundEngine.hapticTap();
      if (s.pos + 1 >= TOTAL_DIGITS) {
        soundEngine.playVictory();
      } else if (newStreak > bestRef.current && bestRef.current > 0 && !recordAnnounced.current) {
        recordAnnounced.current = true;
        soundEngine.playMilestone();
      } else if (newStreak > 0 && newStreak % 50 === 0) {
        soundEngine.playMilestone();
      }
    } else {
      soundEngine.playError();
      soundEngine.hapticError();
      recordAnnounced.current = false;
    }

    setNow(t);
    dispatch({ type: 'INPUT', digit, mode: modeRef.current, now: t });
  }, []);

  const hint = useCallback(() => {
    const s = stateRef.current;
    if (s.status === 'failed' || s.status === 'complete') return;
    soundEngine.playHint();
    soundEngine.hapticHint();
    dispatch({ type: 'HINT', now: Date.now() });
  }, []);

  const reset = useCallback((startPos) => {
    recordAnnounced.current = false;
    dispatch({ type: 'RESET', startPos });
  }, []);

  /** Salta al decimal #n (1-based). */
  const jumpTo = useCallback((n) => {
    const index = Math.max(0, Math.min(TOTAL_DIGITS - 1, Math.floor(n) - 1));
    recordAnnounced.current = false;
    dispatch({ type: 'RESET', startPos: index });
  }, []);

  const setMode = useCallback((m) => {
    setModeState(m);
    saveValue(STORAGE_KEYS.mode, m);
    recordAnnounced.current = false;
    dispatch({ type: 'RESET' });
  }, []);

  // Métricas derivadas
  const clockEnd = state.endTime ?? now;
  const elapsedMs = state.startTime ? Math.max(0, clockEnd - state.startTime) : 0;
  const speed = elapsedMs >= 3000 ? Math.round((state.correct / elapsedMs) * 60000) : null;
  const attempts = state.correct + state.errors;
  const accuracy = attempts > 0 ? Math.round((state.correct / attempts) * 1000) / 10 : null;

  return {
    ...state,
    mode,
    best,
    speed,
    accuracy,
    elapsedMs,
    input,
    hint,
    reset,
    jumpTo,
    setMode,
  };
}
