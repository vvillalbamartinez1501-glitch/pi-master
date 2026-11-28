/**
 * Sintetizador Web Audio API + feedback háptico.
 * No usa archivos de audio: todos los sonidos se generan en tiempo real.
 *
 * Hay varios estilos de sonido (ver SOUND_STYLES); cada uno define cómo suenan
 * el dígito, el error, la pista, los hitos y la victoria.
 */

// Pentatónica de Do mayor en dos octavas: Do4 Re4 Mi4 Sol4 La4 Do5 Re5 Mi5 Sol5 La5
const PENTA = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];
const ARP = [523.25, 659.25, 783.99, 1046.5];

/** Catálogo visible en Ajustes. El primero es el estilo por defecto. */
export const SOUND_STYLES = [
  { id: 'retro', label: 'Teclas retro', description: 'Clic de teclado mecánico de los 80' },
  { id: 'musical', label: 'Musical', description: 'Cada dígito es una nota (el sonido clásico)' },
  { id: 'arcade', label: 'Arcade', description: 'Pitidos chiptune de 8 bits' },
  { id: 'typewriter', label: 'Máquina de escribir', description: 'Golpe de tipo y campanilla' },
  { id: 'bubble', label: 'Burbujas', description: 'Pops suaves y acuosos' },
  { id: 'minimal', label: 'Minimal', description: 'Tic discreto, casi silencioso' },
];

export const DEFAULT_SOUND_STYLE = SOUND_STYLES[0].id;

const STYLES = {
  retro: {
    digit(e, d) {
      // Clic metálico (ruido agudo) + golpe grave de la tecla al tocar fondo.
      e.noise({ duration: 0.025, gain: 0.55, filter: 'bandpass', freq: 3200 + d * 120, q: 1.2 });
      e.tone({ freq: 180 + d * 6, type: 'square', duration: 0.035, gain: 0.12 });
      e.noise({ duration: 0.02, gain: 0.25, filter: 'lowpass', freq: 900, delay: 0.03 });
    },
    error(e) {
      // Zumbido grave tipo "beep" de ordenador antiguo (dos ondas desafinadas).
      e.tone({ freq: 120, type: 'square', duration: 0.28, gain: 0.22 });
      e.tone({ freq: 123, type: 'square', duration: 0.28, gain: 0.18 });
    },
    hint(e) {
      e.noise({ duration: 0.02, gain: 0.4, filter: 'bandpass', freq: 4200, q: 1 });
      e.tone({ freq: 880, type: 'square', duration: 0.05, gain: 0.12, delay: 0.03 });
      e.tone({ freq: 1320, type: 'square', duration: 0.07, gain: 0.12, delay: 0.09 });
    },
    milestone(e) {
      ARP.forEach((freq, i) => e.tone({ freq, type: 'square', duration: 0.09, gain: 0.14, delay: i * 0.06 }));
    },
    victory(e) {
      [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((freq, i) =>
        e.tone({ freq, type: 'square', duration: 0.14, gain: 0.16, delay: i * 0.09 }),
      );
    },
  },

  musical: {
    digit(e, d) {
      const freq = PENTA[d] ?? 440;
      e.tone({ freq, type: 'triangle', duration: 0.2, gain: 0.55 });
      e.tone({ freq: freq * 2, type: 'sine', duration: 0.12, gain: 0.12 });
    },
    error(e) {
      e.tone({ freq: 155, type: 'sawtooth', duration: 0.32, gain: 0.35, slideTo: 70 });
      e.tone({ freq: 98, type: 'square', duration: 0.26, gain: 0.18, slideTo: 55 });
    },
    hint(e) {
      e.tone({ freq: 1046.5, type: 'sine', duration: 0.09, gain: 0.3 });
      e.tone({ freq: 1318.5, type: 'sine', duration: 0.12, gain: 0.3, delay: 0.07 });
    },
    milestone(e) {
      ARP.forEach((freq, i) => e.tone({ freq, type: 'triangle', duration: 0.22, gain: 0.4, delay: i * 0.07 }));
    },
    victory(e) {
      [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((freq, i) =>
        e.tone({ freq, type: 'square', duration: 0.25, gain: 0.22, delay: i * 0.11 }),
      );
    },
  },

  arcade: {
    digit(e, d) {
      const freq = PENTA[d] * 2;
      e.tone({ freq, type: 'square', duration: 0.07, gain: 0.2, slideTo: freq * 1.5 });
    },
    error(e) {
      e.tone({ freq: 440, type: 'square', duration: 0.12, gain: 0.22, slideTo: 220 });
      e.tone({ freq: 220, type: 'square', duration: 0.2, gain: 0.22, slideTo: 60, delay: 0.12 });
    },
    hint(e) {
      // "Moneda": dos notas rápidas.
      e.tone({ freq: 987.77, type: 'square', duration: 0.06, gain: 0.18 });
      e.tone({ freq: 1318.5, type: 'square', duration: 0.16, gain: 0.18, delay: 0.06 });
    },
    milestone(e) {
      [523.25, 783.99, 1046.5, 1567.98].forEach((freq, i) =>
        e.tone({ freq, type: 'square', duration: 0.07, gain: 0.18, delay: i * 0.05 }),
      );
    },
    victory(e) {
      [392, 523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093].forEach((freq, i) =>
        e.tone({ freq, type: 'square', duration: 0.1, gain: 0.16, delay: i * 0.07 }),
      );
    },
  },

  typewriter: {
    digit(e) {
      e.noise({ duration: 0.04, gain: 0.7, filter: 'bandpass', freq: 1800 + Math.random() * 600, q: 0.8 });
      e.noise({ duration: 0.05, gain: 0.35, filter: 'lowpass', freq: 400, delay: 0.005 });
    },
    error(e) {
      e.noise({ duration: 0.12, gain: 0.6, filter: 'lowpass', freq: 500 });
      e.tone({ freq: 110, type: 'sawtooth', duration: 0.22, gain: 0.2, slideTo: 60 });
    },
    hint(e) {
      e.tone({ freq: 2093, type: 'sine', duration: 0.35, gain: 0.25 });
      e.tone({ freq: 4186, type: 'sine', duration: 0.2, gain: 0.06 });
    },
    milestone(e) {
      // Campanilla de fin de línea + retorno de carro.
      e.tone({ freq: 2093, type: 'sine', duration: 0.6, gain: 0.3 });
      e.noise({ duration: 0.25, gain: 0.25, filter: 'bandpass', freq: 900, q: 0.6, delay: 0.15 });
    },
    victory(e) {
      [0, 0.25, 0.5].forEach((delay) => e.tone({ freq: 2093, type: 'sine', duration: 0.5, gain: 0.28, delay }));
    },
  },

  bubble: {
    digit(e, d) {
      const freq = 300 + d * 40;
      e.tone({ freq, type: 'sine', duration: 0.1, gain: 0.5, slideTo: freq * 2.4 });
    },
    error(e) {
      e.tone({ freq: 500, type: 'sine', duration: 0.3, gain: 0.45, slideTo: 90 });
    },
    hint(e) {
      e.tone({ freq: 600, type: 'sine', duration: 0.08, gain: 0.4, slideTo: 1400 });
      e.tone({ freq: 800, type: 'sine', duration: 0.08, gain: 0.4, slideTo: 1800, delay: 0.08 });
    },
    milestone(e) {
      [400, 550, 700, 900].forEach((freq, i) =>
        e.tone({ freq, type: 'sine', duration: 0.1, gain: 0.4, slideTo: freq * 2, delay: i * 0.07 }),
      );
    },
    victory(e) {
      for (let i = 0; i < 8; i += 1) {
        const freq = 350 + i * 90;
        e.tone({ freq, type: 'sine', duration: 0.12, gain: 0.35, slideTo: freq * 2.2, delay: i * 0.08 });
      }
    },
  },

  minimal: {
    digit(e) {
      e.tone({ freq: 1500, type: 'sine', duration: 0.03, gain: 0.18 });
    },
    error(e) {
      e.tone({ freq: 220, type: 'sine', duration: 0.15, gain: 0.3 });
    },
    hint(e) {
      e.tone({ freq: 1800, type: 'sine', duration: 0.05, gain: 0.18 });
      e.tone({ freq: 2200, type: 'sine', duration: 0.05, gain: 0.18, delay: 0.06 });
    },
    milestone(e) {
      e.tone({ freq: 1046.5, type: 'sine', duration: 0.18, gain: 0.25 });
      e.tone({ freq: 1568, type: 'sine', duration: 0.24, gain: 0.25, delay: 0.1 });
    },
    victory(e) {
      ARP.forEach((freq, i) => e.tone({ freq, type: 'sine', duration: 0.3, gain: 0.25, delay: i * 0.12 }));
    },
  },
};

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseBuffer = null;
    this.muted = false;
    this.volume = 0.8;
    this.style = DEFAULT_SOUND_STYLE;
  }

  /** Crea o reanuda el AudioContext. Debe llamarse dentro de un gesto del usuario. */
  unlock() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.masterGain();
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  masterGain() {
    return 0.4 * this.volume;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  setStyle(style) {
    this.style = STYLES[style] ? style : DEFAULT_SOUND_STYLE;
  }

  /** Volumen 0–1. */
  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, Number(volume) || 0));
    if (this.master) this.master.gain.value = this.masterGain();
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
    amp.gain.linearRampToValueAtTime(gain, t0 + 0.005);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc.connect(amp);
    amp.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.03);
  }

  /** Ráfaga de ruido blanco filtrado: clics, golpes de tecla, etc. */
  noise({ duration = 0.03, gain = 0.5, filter = 'bandpass', freq = 2000, q = 1, delay = 0 }) {
    const ctx = this.unlock();
    if (!ctx || this.muted) return;

    if (!this.noiseBuffer) {
      const length = Math.floor(ctx.sampleRate * 0.5);
      this.noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    }

    const t0 = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const biquad = ctx.createBiquadFilter();
    biquad.type = filter;
    biquad.frequency.value = freq;
    biquad.Q.value = q;
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    src.connect(biquad);
    biquad.connect(amp);
    amp.connect(this.master);
    src.start(t0, Math.random() * 0.3);
    src.stop(t0 + duration + 0.02);
  }

  play(cue, digit) {
    const style = STYLES[this.style] ?? STYLES[DEFAULT_SOUND_STYLE];
    style[cue]?.(this, digit);
  }

  playDigit(digit) {
    this.play('digit', digit);
  }

  playError() {
    this.play('error');
  }

  playHint() {
    this.play('hint');
  }

  /** Hitos (cada 50 dígitos, nuevo récord...). */
  playMilestone() {
    this.play('milestone');
  }

  /** Al completar los 1.000 decimales. */
  playVictory() {
    this.play('victory');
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
