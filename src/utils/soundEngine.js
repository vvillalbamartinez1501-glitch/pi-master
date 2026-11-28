/**
 * Sintetizador Web Audio API + feedback háptico.
 * No usa archivos de audio: todas las notas se generan en tiempo real.
 *
 * Cada dígito 0–9 suena con una nota de la escala pentatónica de Do mayor
 * (dos octavas), así cualquier secuencia de π suena "musical".
 */

// Do4 Re4 Mi4 Sol4 La4 Do5 Re5 Mi5 Sol5 La5
const DIGIT_FREQS = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  /** Crea o reanuda el AudioContext. Debe llamarse dentro de un gesto del usuario. */
  unlock() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.32;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  /** Oscilador con envolvente ADSR corta (ataque rápido, caída exponencial). */
  tone({ freq, type = 'triangle', duration = 0.18, gain = 0.6, delay = 0, slideTo = null }) {
    const ctx = this.unlock();
    if (!ctx || this.muted) return;

    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);

    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.linearRampToValueAtTime(gain, t0 + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc.connect(amp);
    amp.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.03);
  }

  /** Nota correspondiente a un dígito (con un armónico suave una octava arriba). */
  playDigit(digit) {
    const freq = DIGIT_FREQS[digit] ?? 440;
    this.tone({ freq, type: 'triangle', duration: 0.2, gain: 0.55 });
    this.tone({ freq: freq * 2, type: 'sine', duration: 0.12, gain: 0.12 });
  }

  /** Tono grave y descendente de error. */
  playError() {
    this.tone({ freq: 155, type: 'sawtooth', duration: 0.32, gain: 0.35, slideTo: 70 });
    this.tone({ freq: 98, type: 'square', duration: 0.26, gain: 0.18, slideTo: 55 });
  }

  /** Doble "ping" para la pista. */
  playHint() {
    this.tone({ freq: 1046.5, type: 'sine', duration: 0.09, gain: 0.3 });
    this.tone({ freq: 1318.5, type: 'sine', duration: 0.12, gain: 0.3, delay: 0.07 });
  }

  /** Arpegio ascendente para hitos (cada 50 dígitos, nuevo récord...). */
  playMilestone() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) =>
      this.tone({ freq, type: 'triangle', duration: 0.22, gain: 0.4, delay: i * 0.07 }),
    );
  }

  /** Fanfarria final al completar los 1.000 decimales. */
  playVictory() {
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((freq, i) =>
      this.tone({ freq, type: 'square', duration: 0.25, gain: 0.22, delay: i * 0.11 }),
    );
  }

  /** Vibración (Android / navegadores compatibles). En iOS no hace nada. */
  vibrate(pattern) {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {
      /* algunos navegadores lanzan si no hay gesto del usuario */
    }
  }

  hapticTap() {
    this.vibrate(8);
  }

  hapticError() {
    this.vibrate([70, 40, 70]);
  }

  hapticHint() {
    this.vibrate(18);
  }
}

export const soundEngine = new SoundEngine();
export default soundEngine;
