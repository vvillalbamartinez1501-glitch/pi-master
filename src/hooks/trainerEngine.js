import { PI_DIGITS, TOTAL_DIGITS } from '../data/piDigits.js';

/**
 * Motor puro del entrenamiento (sin React ni efectos): fácil de testear.
 *
 * Índices: 0 = primer decimal (el "1" de 3.14...). La UI muestra #índice+1.
 * marks[i]: 'ok' | 'err' | 'hint' para cada decimal ya respondido en la partida.
 */

export const MODES = {
  survival: 'survival',
  free: 'free',
};

const MILESTONE_EVERY = 50;

/** Vidas en Supervivencia: cuántos fallos se permiten antes de tener que reiniciar. */
export const LIVES_MIN = 1;
export const LIVES_MAX = 99;
export const DEFAULT_LIVES = 5;

export const clampLives = (n) => {
  const v = Math.round(Number(n));
  return Number.isFinite(v) ? Math.max(LIVES_MIN, Math.min(LIVES_MAX, v)) : DEFAULT_LIVES;
};

const clampIndex = (i) => Math.max(0, Math.min(TOTAL_DIGITS - 1, Math.floor(Number(i) || 0)));

/**
 * lives (sólo Supervivencia): fallos permitidos. Cada fallo resta una vida y, como en el modo
 * estricto, no se avanza hasta escribir el dígito correcto; al llegar a 0 la partida termina.
 *
 * strict (sólo modo Libre): si está activo, un dígito incorrecto no se introduce y el cursor
 * no avanza hasta escribir el correcto. Si no, el fallo se marca y se avanza.
 */
export function createRun({
  startPos = 0,
  mode = MODES.survival,
  strict = true,
  lives = DEFAULT_LIVES,
  ghost = false,
} = {}) {
  const maxLives = clampLives(lives);
  return {
    ghost: Boolean(ghost), // dígitos fantasma visibles ahora mismo
    ghostUsed: Boolean(ghost), // si se han mostrado en algún momento de la partida
    mode: mode === MODES.free ? MODES.free : MODES.survival,
    strict: strict !== false,
    maxLives,
    lives: maxLives,
    startPos: clampIndex(startPos),
    pos: clampIndex(startPos),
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
    missed: null, // índice fallado en modo estricto que aún espera el dígito correcto
  };
}

/**
 * El récord personal cuenta en ambos modos, empezando en el decimal #1 y sin ayudas (ni pistas
 * ni dígitos fantasma). En Libre los fallos no lo anulan (sólo reinician la racha); en
 * Supervivencia sí, aunque queden vidas.
 */
export function isRecordEligible(run) {
  const errorsOk = run.mode === MODES.free || run.errors === 0;
  return run.startPos === 0 && run.hints === 0 && !run.ghostUsed && errorsOk;
}

const isLocked = (run) => run.status === 'failed' || run.status === 'complete';

/** Avanza el cursor un dígito con la marca indicada. */
function advance(state, index, mark, now, patch) {
  const pos = index + 1;
  const done = pos >= TOTAL_DIGITS;
  return {
    ...state,
    missed: null,
    ...patch,
    pos,
    marks: { ...state.marks, [index]: mark },
    status: done ? 'complete' : 'playing',
    startTime: state.startTime ?? now,
    endTime: done ? now : null,
  };
}

export function reducer(state, action) {
  switch (action.type) {
    case 'INPUT': {
      if (isLocked(state)) return state;
      const { digit, now } = action;
      const index = state.pos;
      const expected = PI_DIGITS[index];

      if (digit === expected) {
        const streak = state.streak + 1;
        // Corregido tras un fallo en modo estricto: queda marcado como fallo.
        const mark = state.missed === index ? 'err' : 'ok';
        return advance(state, index, mark, now, {
          streak,
          maxStreak: Math.max(state.maxStreak, streak),
          correct: state.correct + 1,
        });
      }

      if (state.mode === MODES.survival) {
        const lives = state.lives - 1;
        if (lives > 0) {
          // Pierde una vida: no se introduce el dígito y se espera al correcto.
          return {
            ...state,
            lives,
            errors: state.errors + 1,
            streak: 0,
            missed: index,
            lastError: { index, at: now },
            status: 'playing',
            startTime: state.startTime ?? now,
          };
        }
        return {
          ...state,
          lives: 0,
          errors: state.errors + 1,
          status: 'failed',
          startTime: state.startTime ?? now,
          endTime: now,
          failInfo: { index, typed: digit, expected, streak: state.streak },
          streak: 0,
        };
      }

      // Práctica libre estricta: no se introduce el dígito y se espera al correcto.
      if (state.strict) {
        return {
          ...state,
          errors: state.errors + 1,
          streak: 0,
          missed: index,
          lastError: { index, at: now },
          status: 'playing',
          startTime: state.startTime ?? now,
        };
      }

      // Práctica libre: se marca el fallo y se avanza mostrando el dígito correcto.
      return advance(state, index, 'err', now, {
        errors: state.errors + 1,
        streak: 0,
        lastError: { index, at: now },
      });
    }

    case 'HINT': {
      if (isLocked(state)) return state;
      // La pista no rompe la racha, pero tampoco la incrementa (y anula el récord de la partida).
      return advance(state, state.pos, 'hint', action.now, { hints: state.hints + 1 });
    }

    case 'SET_GHOST': {
      const ghost = Boolean(action.ghost);
      // Con la partida terminada ya no hay nada que previsualizar: no anula nada.
      return { ...state, ghost, ghostUsed: state.ghostUsed || (ghost && !isLocked(state)) };
    }

    case 'SET_STRICT':
      return { ...state, strict: Boolean(action.strict) };

    case 'RESET':
      return createRun({
        startPos: action.startPos ?? state.startPos,
        mode: action.mode ?? state.mode,
        strict: action.strict ?? state.strict,
        lives: action.lives ?? state.maxLives,
        ghost: state.ghost,
      });

    default:
      return state;
  }
}

/**
 * Sonidos que provoca pasar de `prev` a `next`.
 * @param {number} recordTarget récord vigente al empezar la partida.
 * @returns {{cue: string, digit?: number}[]}
 */
export function getSoundCues(prev, next, recordTarget) {
  const index = prev.pos;
  const mark = next.marks[index];

  if (next.errors > prev.errors) return [{ cue: 'error' }];
  if (mark === 'hint') return [{ cue: 'hint' }];
  // 'err' sin error nuevo = dígito correcto escrito tras un fallo en modo estricto.
  if (mark !== 'ok' && mark !== 'err') return [];

  const cues = [{ cue: 'digit', digit: PI_DIGITS[index] }];
  if (next.status === 'complete') {
    cues.push({ cue: 'victory' });
  } else if (isRecordEligible(next) && recordTarget > 0 && next.streak === recordTarget + 1) {
    cues.push({ cue: 'record' });
  } else if (next.streak % MILESTONE_EVERY === 0) {
    cues.push({ cue: 'milestone' });
  }
  return cues;
}
