import { describe, expect, it } from 'vitest';
import { PI_DIGITS, TOTAL_DIGITS } from '../data/piDigits.js';
import { MODES, createRun, getSoundCues, isRecordEligible, reducer } from './trainerEngine.js';

const type = (state, digit, now = 1000) => reducer(state, { type: 'INPUT', digit, now });
const typeCorrect = (state, n) => {
  let s = state;
  for (let k = 0; k < n; k += 1) s = type(s, PI_DIGITS[s.pos], 1000 + k);
  return s;
};
const wrong = (index) => (PI_DIGITS[index] + 1) % 10;

describe('piDigits', () => {
  it('contiene 1000 decimales que empiezan por 14159 y acaban en 01989', () => {
    expect(TOTAL_DIGITS).toBe(1000);
    expect(PI_DIGITS.slice(0, 5).join('')).toBe('14159');
    expect(PI_DIGITS.slice(-5).join('')).toBe('01989');
  });
});

describe('reducer', () => {
  it('avanza y suma racha con dígitos correctos', () => {
    const s = typeCorrect(createRun(), 3);
    expect(s).toMatchObject({ pos: 3, streak: 3, maxStreak: 3, correct: 3, status: 'playing' });
    expect(s.marks).toEqual({ 0: 'ok', 1: 'ok', 2: 'ok' });
    expect(s.startTime).toBe(1000);
  });

  it('Supervivencia tiene 5 vidas por defecto', () => {
    expect(createRun()).toMatchObject({ lives: 5, maxLives: 5 });
    expect(createRun({ lives: 0 }).maxLives).toBe(1);
    expect(createRun({ lives: 500 }).maxLives).toBe(99);
  });

  it('en Supervivencia un fallo resta una vida y espera al dígito correcto', () => {
    const s = type(typeCorrect(createRun({ lives: 3 }), 2), wrong(2), 7);
    expect(s).toMatchObject({ pos: 2, lives: 2, errors: 1, streak: 0, status: 'playing', missed: 2 });
    expect(s.lastError).toEqual({ index: 2, at: 7 });
    const fixed = type(s, PI_DIGITS[2], 8);
    expect(fixed).toMatchObject({ pos: 3, lives: 2, missed: null });
    expect(fixed.marks[2]).toBe('err');
    const dead = type(type(fixed, wrong(3), 9), wrong(3), 10);
    expect(dead).toMatchObject({ status: 'failed', lives: 0, errors: 3 });
    expect(dead.failInfo.index).toBe(3);
  });

  it('RESET recupera todas las vidas y puede cambiarlas', () => {
    const s = type(createRun({ lives: 4 }), wrong(0));
    expect(reducer(s, { type: 'RESET' })).toMatchObject({ lives: 4, maxLives: 4 });
    expect(reducer(s, { type: 'RESET', lives: 8 })).toMatchObject({ lives: 8, maxLives: 8 });
  });

  it('en Supervivencia con 1 vida un fallo termina la partida', () => {
    const s = type(typeCorrect(createRun({ lives: 1 }), 4), wrong(4), 5000);
    expect(s.status).toBe('failed');
    expect(s.failInfo).toEqual({ index: 4, typed: wrong(4), expected: PI_DIGITS[4], streak: 4 });
    expect(s.streak).toBe(0);
    expect(s.endTime).toBe(5000);
    // Bloqueada: más entradas no cambian nada.
    expect(type(s, PI_DIGITS[4])).toBe(s);
    expect(reducer(s, { type: 'HINT', now: 1 })).toBe(s);
  });

  it('en Libre estricto (por defecto) un fallo no avanza hasta acertar', () => {
    const s = type(typeCorrect(createRun({ mode: MODES.free }), 2), wrong(2), 7);
    expect(s).toMatchObject({ pos: 2, streak: 0, errors: 1, status: 'playing', missed: 2 });
    expect(s.marks[2]).toBeUndefined();
    expect(s.lastError).toEqual({ index: 2, at: 7 });
    const again = type(s, wrong(2), 8);
    expect(again).toMatchObject({ pos: 2, errors: 2 });
    const fixed = type(again, PI_DIGITS[2], 9);
    expect(fixed).toMatchObject({ pos: 3, correct: 3, errors: 2, missed: null, streak: 1 });
    expect(fixed.marks[2]).toBe('err');
  });

  it('SET_STRICT cambia la opción sin reiniciar y RESET la conserva', () => {
    const s = typeCorrect(createRun({ mode: MODES.free }), 3);
    const off = reducer(s, { type: 'SET_STRICT', strict: false });
    expect(off).toMatchObject({ strict: false, pos: 3, correct: 3 });
    expect(reducer(off, { type: 'RESET' }).strict).toBe(false);
  });

  it('en Libre no estricto un fallo se marca y se sigue', () => {
    const s = type(typeCorrect(createRun({ mode: MODES.free, strict: false }), 2), wrong(2), 7);
    expect(s).toMatchObject({ pos: 3, streak: 0, errors: 1, status: 'playing' });
    expect(s.marks[2]).toBe('err');
    expect(s.lastError).toEqual({ index: 2, at: 7 });
  });

  it('la pista avanza sin romper ni sumar racha', () => {
    const s = reducer(typeCorrect(createRun(), 2), { type: 'HINT', now: 1 });
    expect(s).toMatchObject({ pos: 3, streak: 2, hints: 1 });
    expect(s.marks[2]).toBe('hint');
  });

  it('completa la partida en el último decimal', () => {
    const s = type(createRun({ startPos: TOTAL_DIGITS - 1 }), PI_DIGITS[TOTAL_DIGITS - 1], 9);
    expect(s).toMatchObject({ status: 'complete', pos: TOTAL_DIGITS, endTime: 9 });
  });

  it('RESET conserva inicio y modo salvo que se indiquen', () => {
    const s = typeCorrect(createRun({ startPos: 10, mode: MODES.free }), 3);
    expect(reducer(s, { type: 'RESET' })).toMatchObject({ startPos: 10, pos: 10, mode: MODES.free, streak: 0 });
    expect(reducer(s, { type: 'RESET', mode: MODES.survival, startPos: 0 })).toMatchObject({
      startPos: 0,
      mode: MODES.survival,
    });
  });

  it('acota startPos al rango de decimales', () => {
    expect(createRun({ startPos: -5 }).startPos).toBe(0);
    expect(createRun({ startPos: 5000 }).startPos).toBe(TOTAL_DIGITS - 1);
  });
});

describe('isRecordEligible', () => {
  it('en ambos modos, desde #1, sin pistas ni fantasma', () => {
    expect(isRecordEligible(createRun())).toBe(true);
    expect(isRecordEligible(createRun({ mode: MODES.free }))).toBe(true);
    expect(isRecordEligible(typeCorrect(createRun({ mode: MODES.free }), 10))).toBe(true);
    expect(isRecordEligible(createRun({ ghost: true }))).toBe(false);
    expect(isRecordEligible(reducer(createRun({ mode: MODES.free }), { type: 'HINT', now: 1 }))).toBe(false);
    expect(isRecordEligible(createRun({ startPos: 100 }))).toBe(false);
    expect(isRecordEligible(reducer(createRun(), { type: 'HINT', now: 1 }))).toBe(false);
    expect(isRecordEligible(type(createRun(), wrong(0)))).toBe(false);
  });

  it('en Libre los fallos no anulan el récord (estricto o no)', () => {
    expect(isRecordEligible(type(createRun({ mode: MODES.free }), wrong(0)))).toBe(true);
    expect(isRecordEligible(type(createRun({ mode: MODES.free, strict: false }), wrong(0)))).toBe(true);
  });

  it('activar el fantasma anula la partida aunque luego se apague; reiniciar sin él la limpia', () => {
    const on = reducer(typeCorrect(createRun({ mode: MODES.free }), 3), { type: 'SET_GHOST', ghost: true });
    const off = reducer(on, { type: 'SET_GHOST', ghost: false });
    expect(isRecordEligible(off)).toBe(false);
    expect(isRecordEligible(reducer(off, { type: 'RESET' }))).toBe(true);
    // Reiniciar con el fantasma activo sigue sin contar.
    expect(isRecordEligible(reducer(on, { type: 'RESET' }))).toBe(false);
  });
});

describe('getSoundCues', () => {
  const cues = (prev, next, target = 0) => getSoundCues(prev, next, target).map((c) => c.cue);

  it('nota del dígito al acertar', () => {
    const prev = createRun();
    expect(getSoundCues(prev, type(prev, 1), 0)).toEqual([{ cue: 'digit', digit: 1 }]);
  });

  it('error, pista e hito cada 50', () => {
    const prev = createRun();
    expect(cues(prev, type(prev, wrong(0)))).toEqual(['error']);
    expect(cues(prev, reducer(prev, { type: 'HINT', now: 1 }))).toEqual(['hint']);
    const at49 = typeCorrect(prev, 49);
    expect(cues(at49, typeCorrect(at49, 1))).toEqual(['digit', 'milestone']);
  });

  it('arpegio de récord sólo al superar el récord previo y si la partida cuenta', () => {
    const at5 = typeCorrect(createRun(), 5);
    expect(cues(at5, typeCorrect(at5, 1), 5)).toEqual(['digit', 'record']);
    const at6 = typeCorrect(at5, 1);
    expect(cues(at6, typeCorrect(at6, 1), 5)).toEqual(['digit']);

    const free5 = typeCorrect(createRun({ mode: MODES.free }), 5);
    expect(cues(free5, typeCorrect(free5, 1), 5)).toEqual(['digit', 'record']);

    const ghost5 = typeCorrect(createRun({ mode: MODES.free, ghost: true }), 5);
    expect(cues(ghost5, typeCorrect(ghost5, 1), 5)).toEqual(['digit']);
  });

  it('Libre estricto: error al fallar y nota al corregir', () => {
    const prev = createRun({ mode: MODES.free });
    const missed = type(prev, wrong(0));
    expect(cues(prev, missed)).toEqual(['error']);
    expect(cues(missed, type(missed, PI_DIGITS[0]))).toEqual(['digit']);
  });

  it('fanfarria al completar', () => {
    const prev = createRun({ startPos: TOTAL_DIGITS - 1 });
    expect(cues(prev, type(prev, PI_DIGITS[TOTAL_DIGITS - 1]))).toEqual(['digit', 'victory']);
  });
});
