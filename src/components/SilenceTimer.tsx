import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Check,
  ListVideo,
  Music,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Square,
  VolumeX,
} from 'lucide-react';
import { RosaryLanguage, RosaryLayoutType } from '../types/rosary';
import { LANGUAGE_PACKS } from '../data/rosaryData';
import { relaxingMusicEngine } from '../utils/relaxingMusicEngine';

export const SILENCE_TOTAL_STEPS = 61; // 0 = cross (180s), 1..59 = 59 beads (30s each), 60 = repeated junction large bead (30s)
export const SILENCE_JUNCTION_STEP = 60;
export const SILENCE_CROSS_SECONDS = 180; // 3 minutes on the cross
export const SILENCE_BEAD_SECONDS = 30; // 30 seconds on each of the 60 bead steps (59 + junction)
export const SILENCE_TOTAL_SECONDS =
  SILENCE_CROSS_SECONDS + (SILENCE_TOTAL_STEPS - 1) * SILENCE_BEAD_SECONDS; // 1980s = exactly 33:00

export type SilenceAudioMode = 'music' | 'chime' | 'silent';

const AUDIO_MODE_STORAGE_KEY = 'rosarium_silence_audio_mode_v1';

export function getStepDurationSeconds(step: number): number {
  return step <= 0 ? SILENCE_CROSS_SECONDS : SILENCE_BEAD_SECONDS;
}

export function getRemainingTotalSeconds(step: number, stepRemaining: number): number {
  const clampedStep = Math.max(0, Math.min(SILENCE_TOTAL_STEPS - 1, step));
  const remainingFutureBeads = SILENCE_TOTAL_STEPS - 1 - clampedStep;
  return Math.max(0, stepRemaining) + remainingFutureBeads * SILENCE_BEAD_SECONDS;
}

export function getMysteryNumberForSilenceStep(step: number): number | null {
  if (step < 5 || step >= SILENCE_JUNCTION_STEP) return null; // 0 = cross, 1..4 = intro beads, 60 = junction large bead
  return Math.min(5, Math.floor((step - 5) / 11) + 1);
}

export function mapSilenceStepToDiagram(
  step: number,
  layout: RosaryLayoutType
): { activeIndex: number; activeDecadeNum: number } {
  const s = Math.max(0, Math.min(SILENCE_TOTAL_STEPS - 1, step));

  if (s === SILENCE_JUNCTION_STEP) {
    if (layout === 'cross-ten') {
      return { activeIndex: 0, activeDecadeNum: 5 };
    }
    // node index 5 is dec-1-large (the junction large bead connecting stem and ring)
    return { activeIndex: 5, activeDecadeNum: 5 };
  }

  if (layout === 'circle-full') {
    return {
      activeIndex: s,
      activeDecadeNum: s < 5 ? 1 : Math.min(5, Math.floor((s - 5) / 11) + 1),
    };
  }

  if (layout === 'linear-decade' || layout === 'circle-decade') {
    if (s <= 4) {
      return { activeIndex: s, activeDecadeNum: 1 };
    }
    const decadeIdx = Math.floor((s - 5) / 11);
    const posInDecade = (s - 5) % 11;
    return {
      activeIndex: 5 + posInDecade,
      activeDecadeNum: Math.min(5, decadeIdx + 1),
    };
  }

  // cross-ten (11 nodes: 0 = cross/mystery anchor, 1..10 = 10 small beads)
  if (s <= 4) {
    return { activeIndex: 0, activeDecadeNum: 1 };
  }
  const decadeIdx = Math.floor((s - 5) / 11);
  const posInDecade = (s - 5) % 11;
  return {
    activeIndex: posInDecade,
    activeDecadeNum: Math.min(5, decadeIdx + 1),
  };
}

export function mapDiagramSelectionToSilenceStep(
  nodeIndex: number,
  decadeNum: number,
  layout: RosaryLayoutType
): number {
  const clampedDecade = Math.max(1, Math.min(5, decadeNum));

  if (layout === 'circle-full') {
    return Math.max(0, Math.min(SILENCE_TOTAL_STEPS - 1, nodeIndex));
  }

  if (layout === 'linear-decade' || layout === 'circle-decade') {
    if (nodeIndex <= 4) {
      return Math.max(0, nodeIndex);
    }
    const posInDecade = Math.max(0, Math.min(10, nodeIndex - 5));
    return 5 + (clampedDecade - 1) * 11 + posInDecade;
  }

  // cross-ten
  if (nodeIndex <= 0) {
    return clampedDecade <= 1 ? 0 : 5 + (clampedDecade - 1) * 11;
  }
  const beadNum = Math.max(1, Math.min(10, nodeIndex));
  return 5 + (clampedDecade - 1) * 11 + beadNum;
}

function formatMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function playStepTone(variant: 'major' | 'minor' | 'end') {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const freqs =
      variant === 'end'
        ? [432, 648, 864]
        : variant === 'major'
        ? [432, 864]
        : [528];
    const duration = variant === 'end' ? 2.4 : variant === 'major' ? 1.5 : 0.45;
    const peakBase = variant === 'minor' ? 0.08 : 0.14;

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      const peak = idx === 0 ? peakBase : peakBase * 0.35;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration - idx * 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.08);
    });

    window.setTimeout(() => {
      try {
        void ctx.close();
      } catch {
        // ignore
      }
    }, (duration + 0.3) * 1000);
  } catch {
    // Web Audio unavailable; stay silent gracefully
  }
}

function loadInitialAudioMode(relaxingMusicEnabled: boolean): SilenceAudioMode {
  try {
    const saved = window.localStorage.getItem(AUDIO_MODE_STORAGE_KEY);
    if (saved === 'music' || saved === 'chime' || saved === 'silent') {
      return saved;
    }
  } catch {
    // ignore
  }
  return relaxingMusicEnabled ? 'music' : 'chime';
}

export interface SilenceTimerProps {
  language: RosaryLanguage;
  novenaDay: number;
  isCompletedToday: boolean;
  onMarkSilenceDone: () => void;
  relaxingMusicEnabled: boolean;
  onToggleRelaxingMusic: (enabled: boolean) => void;
  currentStep: number;
  onStepChange: (nextStep: number) => void;
  autoStartToken?: number;
  isPlayAllActive?: boolean;
  onStartPlayAll?: () => void;
  onSilenceCompleted?: () => void;
  onSkipToNextPart?: () => void;
  onStopPlayAll?: () => void;
}

export const SilenceTimer: React.FC<SilenceTimerProps> = ({
  language,
  isCompletedToday,
  onMarkSilenceDone,
  relaxingMusicEnabled,
  onToggleRelaxingMusic,
  currentStep,
  onStepChange,
  autoStartToken = 0,
  isPlayAllActive = false,
  onStartPlayAll,
  onSilenceCompleted,
  onSkipToNextPart,
  onStopPlayAll,
}) => {
  const pack = LANGUAGE_PACKS[language];
  const clampedStep = Math.max(0, Math.min(SILENCE_TOTAL_STEPS - 1, currentStep));

  const [audioMode, setAudioMode] = useState<SilenceAudioMode>(() =>
    loadInitialAudioMode(relaxingMusicEnabled)
  );
  const [running, setRunning] = useState<boolean>(false);
  const [finished, setFinished] = useState<boolean>(false);
  const [stepRemaining, setStepRemaining] = useState<number>(() =>
    getStepDurationSeconds(clampedStep)
  );

  const lastInternalStepRef = useRef<number>(clampedStep);
  const lastAutoTokenRef = useRef<number>(0);
  const stepRef = useRef<number>(clampedStep);
  const audioModeRef = useRef<SilenceAudioMode>(audioMode);
  const onStepChangeRef = useRef(onStepChange);
  const onMarkSilenceDoneRef = useRef(onMarkSilenceDone);
  const onSilenceCompletedRef = useRef(onSilenceCompleted);

  stepRef.current = clampedStep;
  audioModeRef.current = audioMode;
  onStepChangeRef.current = onStepChange;
  onMarkSilenceDoneRef.current = onMarkSilenceDone;
  onSilenceCompletedRef.current = onSilenceCompleted;

  // Keep audioMode in sync if parent checkbox toggled music outside
  useEffect(() => {
    if (relaxingMusicEnabled && audioMode !== 'music') {
      setAudioMode('music');
    } else if (!relaxingMusicEnabled && audioMode === 'music') {
      setAudioMode('chime');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [relaxingMusicEnabled]);

  const handleSelectAudioMode = (mode: SilenceAudioMode) => {
    setAudioMode(mode);
    try {
      window.localStorage.setItem(AUDIO_MODE_STORAGE_KEY, mode);
    } catch {
      // ignore
    }
    onToggleRelaxingMusic(mode === 'music');
  };

  // Sync stepRemaining when user manually selects another bead on the diagram
  useEffect(() => {
    if (clampedStep !== lastInternalStepRef.current) {
      lastInternalStepRef.current = clampedStep;
      setStepRemaining(getStepDurationSeconds(clampedStep));
      setFinished(false);
    }
  }, [clampedStep]);

  // Auto-start 33-min contemplation from the Cross when entered via "Cała Nowenna"
  useEffect(() => {
    if (autoStartToken > 0 && autoStartToken !== lastAutoTokenRef.current) {
      lastAutoTokenRef.current = autoStartToken;
      lastInternalStepRef.current = 0;
      onStepChangeRef.current(0);
      setStepRemaining(SILENCE_CROSS_SECONDS);
      setFinished(false);
      setRunning(true);
      // Opening tone plays in ALL modes (music, chime, and silent start/end only)
      playStepTone('major');
    }
  }, [autoStartToken]);

  // Manage relaxing ambient music playback
  useEffect(() => {
    if (running && audioMode === 'music') {
      relaxingMusicEngine.start();
    } else {
      relaxingMusicEngine.stop();
    }
    return () => {
      relaxingMusicEngine.stop();
    };
  }, [running, audioMode]);

  // Main 1-second progression tick across 60 elements (cross: 180s, 59 beads: 30s each)
  useEffect(() => {
    if (!running) return;

    const timerId = window.setInterval(() => {
      setStepRemaining((prev) => {
        if (prev > 1) {
          return prev - 1;
        }

        const cur = stepRef.current;
        if (cur < SILENCE_TOTAL_STEPS - 1) {
          const next = cur + 1;
          lastInternalStepRef.current = next;
          onStepChangeRef.current(next);
          if (audioModeRef.current !== 'silent') {
            const isMajor =
              next === 5 ||
              next === SILENCE_JUNCTION_STEP ||
              (next > 5 && next < SILENCE_JUNCTION_STEP && (next - 5) % 11 === 0);
            playStepTone(isMajor ? 'major' : 'minor');
          }
          return SILENCE_BEAD_SECONDS;
        }

        // Completed junction large bead (step 60 = exact 33:00)
        setRunning(false);
        setFinished(true);
        relaxingMusicEngine.stop();
        // Closing tone plays in ALL modes (music, chime, and silent start/end only)
        playStepTone('end');
        onMarkSilenceDoneRef.current();
        window.setTimeout(() => {
          onSilenceCompletedRef.current?.();
        }, 1200);
        return 0;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [running]);

  const handleToggleRun = () => {
    if (finished) {
      lastInternalStepRef.current = 0;
      onStepChange(0);
      setStepRemaining(SILENCE_CROSS_SECONDS);
      setFinished(false);
      setRunning(true);
      playStepTone('major');
      return;
    }
    if (!running && clampedStep === 0 && stepRemaining === SILENCE_CROSS_SECONDS) {
      playStepTone('major');
    }
    setRunning((prev) => !prev);
  };

  const handleReset = () => {
    setRunning(false);
    setFinished(false);
    relaxingMusicEngine.stop();
    lastInternalStepRef.current = 0;
    onStepChange(0);
    setStepRemaining(SILENCE_CROSS_SECONDS);
  };

  const stepDuration = getStepDurationSeconds(clampedStep);
  const stepElapsed = Math.max(0, stepDuration - stepRemaining);
  const totalRemaining = finished ? 0 : getRemainingTotalSeconds(clampedStep, stepRemaining);
  const totalElapsed = SILENCE_TOTAL_SECONDS - totalRemaining;
  const totalProgressPct = Math.min(100, Math.round((totalElapsed / SILENCE_TOTAL_SECONDS) * 100));
  const stepProgressPct = Math.min(100, Math.round((stepElapsed / stepDuration) * 100));

  const mysteryNum = getMysteryNumberForSilenceStep(clampedStep);
  const isCross = clampedStep === 0;
  const isIntroBead = clampedStep >= 1 && clampedStep <= 4;
  const isJunction = clampedStep === SILENCE_JUNCTION_STEP;

  const elementLabel = isCross
    ? language === 'pl'
      ? 'Krzyż · 3:00 (3 lata działalności)'
      : language === 'la'
      ? 'Crux · 3:00 (III anni ministerii)'
      : 'Cross · 3:00 (3 yrs of ministry)'
    : isJunction
    ? language === 'pl'
      ? 'Łącznik (duży paciorek) · 0:30 (60 / 60)'
      : language === 'la'
      ? 'Coniunctio (granum magnum) · 0:30 (60 / 60)'
      : 'Junction (large bead) · 0:30 (60 / 60)'
    : language === 'pl'
    ? `Paciorek ${clampedStep} / 60 · 0:30 (30 lat przygotowania)`
    : language === 'la'
    ? `Granum ${clampedStep} / 60 · 0:30 (XXX anni)`
    : `Bead ${clampedStep} / 60 · 0:30 (30 yrs preparation)`;

  const stageTitle = isCross
    ? language === 'pl'
      ? 'Krzyż · 3 minuty (3 lata działalności Jezusa)'
      : language === 'la'
      ? 'Crux · III min (III anni ministerii Iesu)'
      : 'Cross · 3 minutes (3 years of Jesus’ ministry)'
    : isJunction
    ? language === 'pl'
      ? 'Powtórny duży paciorek (łącznik) · 30 s'
      : language === 'la'
      ? 'Reditus ad Granum Magnum (Coniunctio) · 30 s'
      : 'Return to Junction Large Bead · 30 s'
    : isIntroBead
    ? language === 'pl'
      ? `Wprowadzenie · Paciorek ${clampedStep} z 4 (30 s — 30 lat przygotowywania do Misji)`
      : language === 'la'
      ? `Introductio · Granum ${clampedStep} ex 4 (30 s — XXX anni praeparationis)`
      : `Introduction · Bead ${clampedStep} of 4 (30 s — 30 yrs preparation)`
    : language === 'pl'
    ? `Tajemnica ${mysteryNum} · 30 lat przygotowywania Jezusa do Misji`
    : language === 'la'
    ? `Mysterium ${mysteryNum} · XXX anni praeparationis Iesu`
    : `Mystery ${mysteryNum} · 30 Years of Preparation for Mission`;

  const modeLabels: Record<SilenceAudioMode, string> =
    language === 'pl'
      ? { music: 'Muzyka', chime: 'Dźwięki', silent: 'Cisza' }
      : language === 'la'
      ? { music: 'Musica', chime: 'Sonitus', silent: 'Silentium' }
      : { music: 'Music', chime: 'Sounds', silent: 'Silence' };

  const modeHint: Record<SilenceAudioMode, string> =
    language === 'pl'
      ? {
          music: 'Spokojna muzyka ambientowa przez dokładnie 33:00 oraz sygnał początku i końca.',
          chime: 'Delikatne dźwięki przejścia przy każdym paciorku (większy ton na początku tajemnic i łącznika).',
          silent: 'Całkowita cisza — delikatny dźwięk wyłącznie na początku (0:00) i na końcu (33:00).',
        }
      : language === 'la'
      ? {
          music: 'Musica contemplativa per XXXIII:00 cum sonitu in initio et in fine.',
          chime: 'Lenis sonitus transitūs pro singulis granis.',
          silent: 'Plenum silentium — sonitus tantum in initio (0:00) et in fine (33:00).',
        }
      : {
          music: 'Peaceful ambient music for exactly 33:00 with start and end tones.',
          chime: 'Gentle transition chimes at every bead (deeper tone at mysteries and junction).',
          silent: 'Complete silence — a gentle tone only at the start (0:00) and end (33:00).',
        };

  return (
    <div className="space-y-4">
      {/* Compact timer & progression controls */}
      <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-950/55 p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-amber-800 dark:text-amber-400">
            {elementLabel}
          </span>
          <span className="font-mono text-stone-500 dark:text-stone-400 tabular-nums">
            {language === 'pl' ? 'Element' : language === 'la' ? 'Elementum' : 'Element'}{' '}
            {clampedStep + 1} / {SILENCE_TOTAL_STEPS}
          </span>
        </div>

        {/* Dual countdown readout */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-lg bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 p-2.5 text-center">
            <div className="text-[10px] uppercase tracking-wider font-semibold text-stone-500 dark:text-stone-400">
              {language === 'pl' ? 'Ten element' : language === 'la' ? 'Hoc elementum' : 'Current bead'}
            </div>
            <div className="font-mono text-2xl font-bold text-stone-900 dark:text-stone-100 tabular-nums mt-0.5">
              {formatMMSS(stepRemaining)}
            </div>
            <div className="h-1.5 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden mt-1.5">
              <div
                className="h-full bg-amber-600 dark:bg-amber-400 transition-[width] duration-500"
                style={{ width: `${stepProgressPct}%` }}
              />
            </div>
          </div>

          <div className="rounded-lg bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 p-2.5 text-center">
            <div className="text-[10px] uppercase tracking-wider font-semibold text-stone-500 dark:text-stone-400">
              {language === 'pl' ? 'Pozostało łącznie' : language === 'la' ? 'Reliquum totum' : 'Total remaining'}
            </div>
            <div className="font-mono text-2xl font-bold text-stone-900 dark:text-stone-100 tabular-nums mt-0.5">
              {formatMMSS(totalRemaining)}
            </div>
            <div className="h-1.5 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden mt-1.5">
              <div
                className="h-full bg-emerald-600 dark:bg-emerald-400 transition-[width] duration-500"
                style={{ width: `${totalProgressPct}%` }}
              />
            </div>
          </div>
        </div>

        <p className="text-[11px] text-center text-stone-500 dark:text-stone-400">
          {language === 'pl'
            ? '33 lata życia Jezusa → dokładnie 33:00: 3 min = 180 s (połowa okręgu 360° · 3 lata działalności) + 59 paciorków + łącznik (60 × 30 s = dokładnie 30:00 · połowa godziny · 30 lat przygotowywania do Misji)'
            : language === 'la'
            ? 'XXXIII anni vitae Iesu → exacte XXXIII:00: III min = CLXXX s (dimidium circuli CCCLX° · III anni ministerii) + LIX grana + coniunctio (LX × XXX s = XXX:00 · dimidia hora · XXX anni praeparationis)'
            : '33 years of Jesus’ life → exactly 33:00: 3 min = 180 s (half of a 360° circle · 3 yrs ministry) + 59 beads + junction (60 × 30 s = exactly 30:00 · half an hour · 30 yrs preparation for His Mission)'}
        </p>

        {/* Playback buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleRun}
            className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-lg text-xs font-semibold bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400 transition-colors cursor-pointer"
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {running
              ? pack.silence.pause
              : finished
              ? pack.silence.start
              : totalElapsed > 0
              ? pack.silence.resume
              : pack.silence.start}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-lg text-xs font-medium border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{pack.silence.reset}</span>
          </button>
        </div>

        {/* Play All mode trigger or active status */}
        {!isPlayAllActive && onStartPlayAll && (
          <button
            type="button"
            onClick={onStartPlayAll}
            className="w-full inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-700 text-white hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-500 transition-colors cursor-pointer"
          >
            <ListVideo className="w-3.5 h-3.5" />
            <span>
              {language === 'pl'
                ? 'Cała Nowenna (5 części + 33 min ciszy)'
                : language === 'la'
                ? 'Tota Novena (V partes + XXXIII min)'
                : 'Full Novena (5 Parts + 33m Silence)'}
            </span>
          </button>
        )}

        {isPlayAllActive && (
          <div className="rounded-lg border border-amber-300/80 dark:border-amber-700/60 bg-amber-50/90 dark:bg-amber-950/40 px-3 py-2.5 space-y-2 text-xs">
            <span className="block font-semibold text-amber-950 dark:text-amber-200">
              {language === 'pl'
                ? 'Tryb Całej Nowenny: po 33:00 (krzyż + 59 paciorków + łącznik) automatycznie przejdzie do Tajemnic Światła.'
                : language === 'la'
                ? 'Modus totius: post XXXIII:00 (crux + LIX grana + coniunctio) ad Mysteria Lucis perget.'
                : 'Full Novena mode: auto-advances to Luminous Mysteries after 33:00 (cross + 59 beads + junction).'}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {onSkipToNextPart && (
                <button
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    relaxingMusicEngine.stop();
                    onSkipToNextPart();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-700 text-white hover:bg-amber-800 font-semibold cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  <span>{language === 'pl' ? 'Następna część' : 'Next part'}</span>
                </button>
              )}
              {onStopPlayAll && (
                <button
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    relaxingMusicEngine.stop();
                    onStopPlayAll();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-200/70 dark:hover:bg-stone-800 font-medium cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>Stop</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* 3 Audio Modes: Muzyka / Dźwięki / Cisza */}
        <div
          role="group"
          aria-label={language === 'pl' ? 'Tryb dźwięku w ciszy' : 'Silence audio mode'}
          className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-stone-200/80 dark:bg-stone-800"
        >
          {(
            [
              { id: 'music' as const, icon: Music },
              { id: 'chime' as const, icon: Bell },
              { id: 'silent' as const, icon: VolumeX },
            ]
          ).map(({ id, icon: Icon }) => {
            const active = audioMode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectAudioMode(id)}
                className={`min-h-[36px] px-2 py-1.5 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-stone-950 text-stone-900 dark:text-amber-300 shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{modeLabels[id]}</span>
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-center text-stone-500 dark:text-stone-400">
          {modeHint[audioMode]}
        </p>
      </div>

      {/* Contextual text for the active element */}
      <div className="space-y-3 pt-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100">
            {stageTitle}
          </h3>
          {finished && (
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              {pack.silence.completedNotice}
            </span>
          )}
        </div>

        {isCross ? (
          <div className="space-y-2.5 text-sm leading-relaxed text-stone-800 dark:text-stone-200">
            <p className="text-xs text-stone-600 dark:text-stone-400">
              {pack.prayerTexts.signOfCross}
            </p>
            <p className="font-serif text-[15px] leading-relaxed text-stone-900 dark:text-stone-100">
              {pack.prayerTexts.salveRegina}
            </p>
            <p className="text-xs italic text-amber-800 dark:text-amber-300">
              {language === 'pl'
                ? 'Jesteśmy w połowie czasu: 3 minuty (180 sekund — jak 180°, połowa pełnego okręgu 360°) na krzyżu symbolizują 3 lata publicznej działalności Jezusa. Następnie różaniec poprowadzi Cię co 30 sekund (połowa minuty) przez 59 paciorków oraz powtórny duży paciorek-łącznik (60 × 30 s = dokładnie 30:00 — połowa godziny) na pamiątkę 30 lat przygotowywania Jezusa do Misji (łącznie dokładnie 33:00).'
                : language === 'la'
                ? 'In medio temporis sumus: III minutae (CLXXX secunda — ut CLXXX°, dimidium circuli CCCLX°) in Cruce significant III annos ministerii publici Iesu. Deinde rosarium te per LIX grana et reditum ad granum magnum coniunctionis singulis XXX secundis (LX × XXX s = exacte XXX:00 — dimidia hora) ducet in memoriam XXX annorum praeparationis ad Missionem (exacte XXXIII:00).'
                : 'We are in the middle of time: 3 minutes (180 seconds — like 180°, half of a 360° circle) at the Cross symbolize Jesus’ 3 years of public ministry. Then the rosary guides you every 30 seconds (half a minute) across 59 beads plus the repeated large junction bead (60 × 30 s = exactly 30:00 — half an hour) recalling His 30 years of preparation for His Mission (exactly 33:00 total).'}
            </p>
          </div>
        ) : isJunction ? (
          <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
            {language === 'pl'
              ? 'Ostatnie 30 sekund (połowa minuty) przeznaczone na powtórny duży paciorek pełniący funkcję łącznika różańca — zamyka dokładnie 30:00 modlitwy na paciorkach (60 × 30 s) oraz dokładnie 33:00 całych Tajemnic Ciszy.'
              : language === 'la'
              ? 'Ultima XXX secunda (dimidia minuta) pro reditu ad granum magnum coniunctionis — claudunt exacte XXX:00 orationis in granis (LX × XXX s) et XXXIII:00 totorum Mysteriorum Silentii.'
              : 'The final 30 seconds (half a minute) are reserved for returning to the large junction bead — completing exactly 30:00 on the beads (60 × 30 s) and exactly 33:00 of the entire Mysteries of Silence.'}
          </p>
        ) : isIntroBead ? (
          <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
            {language === 'pl'
              ? '30 sekund (połowa minuty) na paciorek — w nawiązaniu do 30 lat przygotowywania Jezusa do Misji (ok. 30 minut = połowa godziny). W ciszy powierz Bogu swoją wiarę, nadzieję i miłość.'
              : language === 'la'
              ? 'XXX secunda (dimidia minuta) pro singulis granis — in memoriam XXX annorum praeparationis Iesu ad Missionem (~XXX min = dimidia hora). Commenda Deo fidem, spem et caritatem tuam.'
              : '30 seconds (half a minute) per bead — recalling Jesus’ 30 years of preparation for His Mission (~30 minutes = half an hour). In silence, entrust your faith, hope, and love to God.'}
          </p>
        ) : (
          <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
            {pack.silence.guidance}
          </p>
        )}

        {/* Numbered 1..5 mystery buttons — NO invented names */}
        <div className="pt-2 flex flex-wrap items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((num) => {
            const targetStep = 5 + (num - 1) * 11;
            const isActiveMystery = mysteryNum === num;
            return (
              <button
                key={num}
                type="button"
                onClick={() => onStepChange(targetStep)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  isActiveMystery
                    ? 'bg-amber-600 text-white border-amber-500'
                    : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-amber-500/50'
                }`}
              >
                {language === 'pl'
                  ? `Tajemnica ${num}`
                  : language === 'la'
                  ? `Mysterium ${num}`
                  : `Mystery ${num}`}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => onStepChange(SILENCE_JUNCTION_STEP)}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              isJunction
                ? 'bg-amber-600 text-white border-amber-500'
                : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-amber-500/50'
            }`}
          >
            {language === 'pl'
              ? 'Łącznik'
              : language === 'la'
              ? 'Coniunctio'
              : 'Junction'}
          </button>
        </div>

        <div className="pt-3 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onMarkSilenceDone}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              isCompletedToday
                ? 'border-emerald-700/40 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                : 'border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            {isCompletedToday ? pack.controls.partDone : pack.controls.markPartDone}
          </button>
        </div>
      </div>
    </div>
  );
};
