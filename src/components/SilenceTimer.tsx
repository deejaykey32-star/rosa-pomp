import React, { useEffect, useRef, useState } from 'react';
import { Bell, BellOff, Check, Music, Pause, Play, RotateCcw, SkipForward, Square } from 'lucide-react';
import { RosaryLanguage } from '../types/rosary';
import { LANGUAGE_PACKS, PART_ARTWORK } from '../data/rosaryData';
import { relaxingMusicEngine } from '../utils/relaxingMusicEngine';

interface SilenceTimerProps {
  language: RosaryLanguage;
  novenaDay: number;
  isCompletedToday: boolean;
  onMarkSilenceDone: () => void;
  relaxingMusicEnabled: boolean;
  onToggleRelaxingMusic: (enabled: boolean) => void;
  autoStart?: boolean;
  isPlayAllActive?: boolean;
  onSilenceCompleted?: () => void;
  onSkipToNextPart?: () => void;
  onStopPlayAll?: () => void;
}

const TOTAL_SECONDS = 30 * 60; // 30 minutes exact
const SILENCE_YOUTUBE_EMBED_URL = 'https://www.youtube.com/embed/Orc7lHFSqNY?rel=0';
const SILENCE_YOUTUBE_URL = 'https://www.youtube.com/live/Orc7lHFSqNY?si=AaYJYlbHHhXaXtHJ';

function playMeditationBell() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const frequencies = [432, 864, 1296];
    frequencies.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      const peak = idx === 0 ? 0.16 : idx === 1 ? 0.06 : 0.025;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4 - idx * 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 2.5);
    });
  } catch {
    // Audio playback blocked or unavailable; stay silent gracefully
  }
}

function formatMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const SilenceTimer: React.FC<SilenceTimerProps> = ({
  language,
  novenaDay,
  isCompletedToday,
  onMarkSilenceDone,
  relaxingMusicEnabled,
  onToggleRelaxingMusic,
  autoStart = false,
  isPlayAllActive = false,
  onSilenceCompleted,
  onSkipToNextPart,
  onStopPlayAll,
}) => {
  const pack = LANGUAGE_PACKS[language];
  const [remaining, setRemaining] = useState<number>(TOTAL_SECONDS);
  const [running, setRunning] = useState<boolean>(autoStart);
  const [bellEnabled, setBellEnabled] = useState<boolean>(true);
  const [imgError, setImgError] = useState<boolean>(false);
  const intervalRef = useRef<number | null>(null);
  const onSilenceCompletedRef = useRef(onSilenceCompleted);
  const onMarkSilenceDoneRef = useRef(onMarkSilenceDone);
  onSilenceCompletedRef.current = onSilenceCompleted;
  onMarkSilenceDoneRef.current = onMarkSilenceDone;

  // Auto-start 30-minute timer when entered via Play All Parts
  useEffect(() => {
    if (autoStart) {
      setRemaining(TOTAL_SECONDS);
      setRunning(true);
      if (bellEnabled) playMeditationBell();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  // Manage relaxing ambient music while timer is running and checkbox is enabled
  useEffect(() => {
    if (running && relaxingMusicEnabled) {
      relaxingMusicEngine.start();
    } else {
      relaxingMusicEngine.stop();
    }
    return () => {
      relaxingMusicEngine.stop();
    };
  }, [running, relaxingMusicEnabled]);

  useEffect(() => {
    if (!running) {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          relaxingMusicEngine.stop();
          if (bellEnabled) playMeditationBell();
          onMarkSilenceDoneRef.current();
          window.setTimeout(() => {
            onSilenceCompletedRef.current?.();
          }, 1500);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [running, bellEnabled]);

  const elapsed = TOTAL_SECONDS - remaining;
  const progress = elapsed / TOTAL_SECONDS;
  const ringRadius = 112;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = ringCircumference * (1 - progress);
  const finished = remaining === 0;

  const handleToggle = () => {
    if (finished) {
      setRemaining(TOTAL_SECONDS);
      setRunning(true);
      if (bellEnabled) playMeditationBell();
      return;
    }
    if (!running && remaining === TOTAL_SECONDS && bellEnabled) {
      playMeditationBell();
    }
    setRunning((prev) => !prev);
  };

  const handleReset = () => {
    setRunning(false);
    setRemaining(TOTAL_SECONDS);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      {/* Left: Framed sacred cloister painting & contemplation text */}
      <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl overflow-hidden bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-200 dark:bg-stone-800">
          {!imgError ? (
            <img
              src={PART_ARTWORK.silence}
              alt={pack.silence.title}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-stone-200 to-stone-300 dark:from-stone-800 dark:to-stone-900 flex items-center justify-center p-6 text-center">
              <span className="font-serif text-2xl text-stone-600 dark:text-stone-300">
                {pack.parts.silence.name}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col justify-end p-6">
            <p className="text-xs font-medium text-stone-200/90 tracking-wide">
              {pack.silence.durationNote} · {pack.novena.dayLabel} {novenaDay} {pack.novena.ofDays}
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white mt-1">
              {pack.silence.title}
            </h2>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
            {pack.silence.guidance}
          </p>
          <div className="flex items-center justify-between pt-3 border-t border-stone-200 dark:border-stone-800 text-xs text-stone-500 dark:text-stone-400">
            <span>{pack.parts.silence.subtitle}</span>
            <button
              type="button"
              onClick={() => setBellEnabled((b) => !b)}
              className="inline-flex items-center gap-1.5 font-medium text-stone-700 dark:text-stone-300 hover:text-amber-800 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {bellEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
              {bellEnabled ? pack.silence.bellOn : pack.silence.bellOff}
            </button>
          </div>
        </div>
      </div>

      {/* Right: 30-Minute Stopwatch Dial & Controls */}
      <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-6 sm:p-8 flex flex-col items-center justify-center text-center">
        <div className="relative w-56 h-56 sm:w-72 sm:h-72 flex items-center justify-center">
          <svg viewBox="0 0 260 260" className="w-full h-full -rotate-90">
            <circle
              cx="130"
              cy="130"
              r={ringRadius}
              fill="none"
              className="stroke-stone-200 dark:stroke-stone-800"
              strokeWidth="6"
            />
            <circle
              cx="130"
              cy="130"
              r={ringRadius}
              fill="none"
              className="stroke-amber-700 dark:stroke-amber-400 transition-[stroke-dashoffset] duration-500 ease-out"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xs font-medium text-stone-500 dark:text-stone-400 mb-1">
              {pack.silence.remaining}
            </span>
            <span className="font-mono text-4xl sm:text-6xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 tabular-nums">
              {formatMMSS(remaining)}
            </span>
            <span className="font-mono text-xs text-stone-500 dark:text-stone-400 mt-2 tabular-nums">
              {pack.silence.elapsed}: {formatMMSS(elapsed)}
            </span>
          </div>
        </div>

        {finished && (
          <p className="mt-4 text-sm font-medium text-emerald-800 dark:text-emerald-300 max-w-md">
            {pack.silence.completedNotice}
          </p>
        )}

        <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3 mt-7">
          <button
            type="button"
            onClick={handleToggle}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl text-sm font-semibold bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running
              ? pack.silence.pause
              : remaining < TOTAL_SECONDS && !finished
              ? pack.silence.resume
              : pack.silence.start}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-xl text-sm font-medium border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {pack.silence.reset}
          </button>

          <button
            type="button"
            onClick={onMarkSilenceDone}
            className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-xl text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isCompletedToday
                ? 'border-emerald-700/40 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-700/50'
                : 'border-amber-700/40 text-amber-900 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30'
            }`}
          >
            <Check className="w-4 h-4" />
            {isCompletedToday ? pack.controls.partDone : pack.controls.markPartDone}
          </button>
        </div>

        {/* Relaxing music checkbox + Play-All banner */}
        <div className="w-full max-w-md mt-5 flex flex-col items-center gap-3">
          <label className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-950/70 text-xs sm:text-sm font-medium text-stone-800 dark:text-stone-200 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={relaxingMusicEnabled}
              onChange={(e) => onToggleRelaxingMusic(e.target.checked)}
              className="w-4 h-4 rounded accent-amber-700 dark:accent-amber-500 cursor-pointer"
            />
            <Music className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
            <span>
              {language === 'pl'
                ? 'Muzyka relaksacyjna w części ciszy'
                : language === 'la'
                ? 'Musica contemplativa in silentio'
                : 'Relaxing music during Silence'}
            </span>
          </label>

          {isPlayAllActive && (
            <div className="w-full rounded-xl border border-amber-300/80 dark:border-amber-700/60 bg-amber-50/90 dark:bg-amber-950/40 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-amber-950 dark:text-amber-200">
                {language === 'pl'
                  ? 'Tryb całości: trwa 30 minut ciszy (po zakończeniu przejdzie do kolejnej części)'
                  : language === 'la'
                  ? 'Modus totius: XXX min. silentii'
                  : 'Play All mode: 30 min silence (auto-continues after)'}
              </span>
              <div className="flex items-center gap-2">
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
                    <span>{language === 'pl' ? 'Stop' : 'Stop'}</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="w-full mt-6 pt-5 border-t border-stone-200/80 dark:border-stone-800 space-y-2.5">
          <div className="w-full aspect-video rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-black shadow-xs">
            <iframe
              src={SILENCE_YOUTUBE_EMBED_URL}
              title={
                language === 'pl'
                  ? 'Wideo modlitwy w ciszy — YouTube'
                  : language === 'la'
                  ? 'Video orationis in silentio — YouTube'
                  : 'Silence Prayer Video — YouTube'
              }
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              loading="lazy"
            />
          </div>
          <div className="text-right">
            <a
              href={SILENCE_YOUTUBE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-stone-500 dark:text-stone-400 hover:text-amber-800 dark:hover:text-amber-400 underline underline-offset-2 transition-colors"
            >
              {language === 'pl'
                ? 'Otwórz bezpośrednio na YouTube'
                : language === 'la'
                ? 'Aperi directe in YouTube'
                : 'Open directly on YouTube'}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
