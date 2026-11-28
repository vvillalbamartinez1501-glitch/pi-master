import { useCallback, useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import CollapsibleStats from './components/CollapsibleStats.jsx';
import PiDisplay from './components/PiDisplay.jsx';
import ControlsBar from './components/ControlsBar.jsx';
import MobileNumpad from './components/MobileNumpad.jsx';
import StudyModal from './components/StudyModal.jsx';
import FailureCard from './components/FailureCard.jsx';
import { usePiTrainer } from './hooks/usePiTrainer.js';
import { soundEngine } from './utils/soundEngine.js';
import { loadValue, saveValue, STORAGE_KEYS } from './utils/storage.js';
import './App.css';

/** Variantes azules del selector rápido. `swatch` y `meta` deben coincidir con theme.css. */
const THEMES = [
  { id: 'cobalto', label: 'Cobalto', swatch: '#2563EB', meta: '#2563EB' },
  { id: 'electrico', label: 'Eléctrico', swatch: '#0066FF', meta: '#0066FF' },
  { id: 'oceano', label: 'Océano', swatch: '#0369A1', meta: '#0369A1' },
];

const isTouchDevice = () =>
  typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches || navigator.maxTouchPoints > 0);

export default function App() {
  const trainer = usePiTrainer();
  const { input, hint, reset, jumpTo, setMode, status } = trainer;

  const [theme, setTheme] = useState(() => {
    const saved = loadValue(STORAGE_KEYS.theme, 'cobalto');
    return THEMES.some((t) => t.id === saved) ? saved : 'cobalto';
  });
  const [muted, setMuted] = useState(() => loadValue(STORAGE_KEYS.muted, false));
  const [statsOpen, setStatsOpen] = useState(() =>
    loadValue(STORAGE_KEYS.statsOpen, typeof window === 'undefined' ? true : window.innerHeight >= 720),
  );
  const [ghost, setGhost] = useState(() => loadValue(STORAGE_KEYS.ghost, false));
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

  useEffect(() => saveValue(STORAGE_KEYS.statsOpen, statsOpen), [statsOpen]);
  useEffect(() => saveValue(STORAGE_KEYS.ghost, ghost), [ghost]);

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

  // Teclado físico: 0–9, H (pista), Enter (reintentar tras fallo).
  useEffect(() => {
    const onKey = (e) => {
      if (studyOpen || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable) return;

      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (!e.repeat) input(Number(e.key));
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        if (!e.repeat) hint();
      } else if (e.key === 'Enter' && (status === 'failed' || status === 'complete')) {
        e.preventDefault();
        reset();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [input, hint, reset, status, studyOpen]);

  const closeStudy = useCallback(() => setStudyOpen(false), []);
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
        themes={THEMES}
        theme={theme}
        onThemeChange={setTheme}
        muted={muted}
        onToggleMute={() => setMuted((m) => !m)}
        numpadOpen={numpadOpen}
        onToggleNumpad={toggleNumpad}
        onOpenStudy={() => setStudyOpen(true)}
      />

      <CollapsibleStats
        open={statsOpen}
        onToggle={() => setStatsOpen((o) => !o)}
        streak={trainer.streak}
        best={trainer.best}
        speed={trainer.speed}
        accuracy={trainer.accuracy}
      />

      <main className="app__main">
        <PiDisplay
          pos={trainer.pos}
          startPos={trainer.startPos}
          marks={trainer.marks}
          ghost={ghost}
          status={status}
          lastError={trainer.lastError}
          recordEligible={trainer.recordEligible}
        >
          {status === 'failed' && trainer.failInfo && (
            <FailureCard
              type="fail"
              failInfo={trainer.failInfo}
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
        ghost={ghost}
        onToggleGhost={() => setGhost((g) => !g)}
        onJump={jumpTo}
        onHint={hint}
        onRestart={() => reset()}
        compact={numpadOpen}
      />

      {numpadOpen && !locked && <MobileNumpad onDigit={input} onHint={hint} onRestart={() => reset()} />}

      {studyOpen && <StudyModal onClose={closeStudy} currentPos={trainer.pos} onPracticeFrom={practiceFrom} />}
    </div>
  );
}
