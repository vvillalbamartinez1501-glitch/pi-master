import { useCallback, useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import CollapsibleStats from './components/CollapsibleStats.jsx';
import PiDisplay from './components/PiDisplay.jsx';
import ControlsBar from './components/ControlsBar.jsx';
import MobileNumpad from './components/MobileNumpad.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import { DEFAULT_GHOST_COUNT, DEFAULT_PAD_LAYOUT, GHOST_MAX, GHOST_MIN, PAD_LAYOUTS } from './utils/settings.js';
import StudyModal from './components/StudyModal.jsx';
import FailureCard from './components/FailureCard.jsx';
import { usePiTrainer } from './hooks/usePiTrainer.js';
import { DEFAULT_SOUND_STYLE, SOUND_STYLES, soundEngine } from './utils/soundEngine.js';
import { loadValue, saveValue, STORAGE_KEYS } from './utils/storage.js';
import './App.css';

/** Variantes azules (Ajustes → Color). `swatch` y `meta` deben coincidir con theme.css. */
const THEMES = [
  { id: 'cobalto', label: 'Cobalto', swatch: '#2563EB', meta: '#2563EB' },
  { id: 'electrico', label: 'Eléctrico', swatch: '#0066FF', meta: '#0066FF' },
  { id: 'oceano', label: 'Océano', swatch: '#0369A1', meta: '#0369A1' },
];

const isTouchDevice = () =>
  typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches || navigator.maxTouchPoints > 0);

export default function App() {
  const trainer = usePiTrainer();
  const { input, hint, reset, jumpTo, setMode, setGhost, status, ghost } = trainer;

  const [theme, setTheme] = useState(() => {
    const saved = loadValue(STORAGE_KEYS.theme, 'cobalto');
    return THEMES.some((t) => t.id === saved) ? saved : 'cobalto';
  });
  const [muted, setMuted] = useState(() => loadValue(STORAGE_KEYS.muted, false));
  const [statsOpen, setStatsOpen] = useState(() => loadValue(STORAGE_KEYS.statsOpen, false));
  const [ghostCount, setGhostCount] = useState(() => {
    const n = Number(loadValue(STORAGE_KEYS.ghostCount, DEFAULT_GHOST_COUNT));
    return Number.isFinite(n) ? Math.max(GHOST_MIN, Math.min(GHOST_MAX, Math.round(n))) : DEFAULT_GHOST_COUNT;
  });
  const [padLayout, setPadLayout] = useState(() => {
    const saved = loadValue(STORAGE_KEYS.padLayout, DEFAULT_PAD_LAYOUT);
    return PAD_LAYOUTS.some((l) => l.id === saved) ? saved : DEFAULT_PAD_LAYOUT;
  });
  const [soundStyle, setSoundStyle] = useState(() => {
    const saved = loadValue(STORAGE_KEYS.soundStyle, DEFAULT_SOUND_STYLE);
    return SOUND_STYLES.some((st) => st.id === saved) ? saved : DEFAULT_SOUND_STYLE;
  });
  const [volume, setVolume] = useState(() => {
    const v = Number(loadValue(STORAGE_KEYS.volume, 0.8));
    return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.8;
  });
  const [settingsOpen, setSettingsOpen] = useState(false);
  // Táctil: desplegado automáticamente. Escritorio: oculto salvo que el usuario lo abra.
  const [numpadOpen, setNumpadOpen] = useState(() => isTouchDevice() || loadValue(STORAGE_KEYS.numpad, false));
  const [studyOpen, setStudyOpen] = useState(false);

  // Tema: cambia las variables CSS en vivo vía data-theme.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    const t = THEMES.find((x) => x.id === theme);
    if (meta && t) meta.setAttribute('content', t.meta);
    saveValue(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    soundEngine.setMuted(muted);
    saveValue(STORAGE_KEYS.muted, muted);
  }, [muted]);

  useEffect(() => {
    soundEngine.setStyle(soundStyle);
    saveValue(STORAGE_KEYS.soundStyle, soundStyle);
  }, [soundStyle]);

  useEffect(() => {
    soundEngine.setVolume(volume);
    saveValue(STORAGE_KEYS.volume, volume);
  }, [volume]);

  useEffect(() => saveValue(STORAGE_KEYS.statsOpen, statsOpen), [statsOpen]);
  useEffect(() => saveValue(STORAGE_KEYS.ghostCount, ghostCount), [ghostCount]);
  useEffect(() => saveValue(STORAGE_KEYS.padLayout, padLayout), [padLayout]);

  const toggleNumpad = useCallback(() => {
    setNumpadOpen((open) => {
      if (!isTouchDevice()) saveValue(STORAGE_KEYS.numpad, !open);
      return !open;
    });
  }, []);

  // El AudioContext sólo puede arrancar tras un gesto del usuario.
  useEffect(() => {
    const unlock = () => soundEngine.unlock();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Teclado físico: 0–9, H (pista), F (fantasma), R (reiniciar), Enter (reintentar tras fallo).
  useEffect(() => {
    const onKey = (e) => {
      if (studyOpen || settingsOpen || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable) return;

      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (!e.repeat) input(Number(e.key));
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        if (!e.repeat) hint();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        if (!e.repeat) setGhost(!ghost);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        if (!e.repeat) reset();
      } else if (e.key === 'Enter' && (status === 'failed' || status === 'complete')) {
        e.preventDefault();
        reset();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [input, hint, reset, setGhost, ghost, status, studyOpen, settingsOpen]);

  const closeStudy = useCallback(() => setStudyOpen(false), []);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);
  const practiceFrom = useCallback(
    (n) => {
      jumpTo(n);
      setStudyOpen(false);
    },
    [jumpTo],
  );

  const locked = status === 'failed' || status === 'complete';

  return (
    <div className={`app ${numpadOpen && !locked ? 'has-numpad' : ''}`}>
      <Header
        muted={muted}
        onToggleMute={() => setMuted((m) => !m)}
        numpadOpen={numpadOpen}
        onToggleNumpad={toggleNumpad}
        onOpenStudy={() => setStudyOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="app__main">
        <PiDisplay
          pos={trainer.pos}
          startPos={trainer.startPos}
          marks={trainer.marks}
          ghost={ghost}
          ghostCount={ghostCount}
          status={status}
          lastError={trainer.lastError}
          recordEligible={trainer.recordEligible}
        >
          {status === 'failed' && trainer.failInfo && (
            <FailureCard
              type="fail"
              failInfo={trainer.failInfo}
              maxLives={trainer.maxLives}
              onRetry={() => reset()}
              onContinueFrom={(n) => jumpTo(n)}
            />
          )}
          {status === 'complete' && <FailureCard type="complete" streak={trainer.maxStreak} onRetry={() => reset(0)} />}
        </PiDisplay>
      </main>

      <ControlsBar
        mode={trainer.mode}
        onModeChange={setMode}
        strict={trainer.strict}
        onToggleStrict={() => trainer.setStrict(!trainer.strict)}
        lives={trainer.lives}
        maxLives={trainer.maxLives}
        onLivesChange={trainer.setLives}
        ghost={ghost}
        ghostCount={ghostCount}
        onToggleGhost={() => setGhost(!ghost)}
        onJump={jumpTo}
        onHint={hint}
        onRestart={() => reset()}
        compact={numpadOpen}
      />

      {numpadOpen && !locked && (
        <MobileNumpad layout={padLayout} onDigit={input} onHint={hint} onRestart={() => reset()} />
      )}

      <CollapsibleStats
        open={statsOpen}
        onToggle={() => setStatsOpen((o) => !o)}
        streak={trainer.streak}
        best={trainer.best}
        speed={trainer.speed}
        accuracy={trainer.accuracy}
      />

      {settingsOpen && (
        <SettingsModal
          onClose={closeSettings}
          themes={THEMES}
          theme={theme}
          onThemeChange={setTheme}
          padLayout={padLayout}
          onPadLayoutChange={setPadLayout}
          ghostCount={ghostCount}
          onGhostCountChange={setGhostCount}
          muted={muted}
          onToggleMute={() => setMuted((m) => !m)}
          soundStyle={soundStyle}
          onSoundStyleChange={setSoundStyle}
          volume={volume}
          onVolumeChange={setVolume}
        />
      )}

      {studyOpen && <StudyModal onClose={closeStudy} currentPos={trainer.pos} onPracticeFrom={practiceFrom} />}
    </div>
  );
}
