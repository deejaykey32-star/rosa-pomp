import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ListVideo,
  Music,
  Pause,
  Play,
  SlidersHorizontal,
  Square,
  Volume2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { RosaryLanguage } from '../types/rosary';
import { LANGUAGE_PACKS } from '../data/rosaryData';
import {
  ClassifiedVoice,
  getClassifiedVoicesForLanguage,
  isTtsSupported,
  prayerTts,
  TtsEnginePreference,
} from '../utils/prayerTts';

interface PrayerAudioPlayerProps {
  language: RosaryLanguage;
  /** Unique key representing the current prayer step (changes when bead or mode changes) */
  stepKey: string;
  /** Full spoken text for the currently active bead or closing prayer */
  spokenText: string;
  /** Whether there is a next step to advance to when auto-advance is enabled */
  canAdvance: boolean;
  /** Advances to the next bead (or closing prayer / next part in play-all mode) */
  onAdvanceNext: () => void;
  /** True when Rosary mode (shows Play Single / Play All + Relaxing Music checkbox) */
  isRosaryMode?: boolean;
  /** True when full automatic multi-part playback (including 30-min silence) is active */
  playAllActive?: boolean;
  /** Incremented by parent when entering a new part automatically in Play All mode */
  autoStartToken?: number;
  /** Starts automatic playback of all parts including 30-min silence */
  onStartPlayAll?: () => void;
  /** Stops Play All mode */
  onStopPlayAll?: () => void;
  /** Relaxing music toggle for Silence part */
  relaxingMusicEnabled?: boolean;
  onToggleRelaxingMusic?: (enabled: boolean) => void;
}

const RATE_OPTIONS = [0.78, 0.9, 1.0, 1.12];
const TTS_PREFS_KEY = 'rosarium_tts_prefs_v1';

interface SavedTtsPrefs {
  preference: TtsEnginePreference;
  rate: number;
  autoAdvance: boolean;
  voiceByLang: Partial<Record<RosaryLanguage, string>>;
}

function loadTtsPrefs(): SavedTtsPrefs {
  try {
    const raw = window.localStorage.getItem(TTS_PREFS_KEY);
    if (!raw) {
      return { preference: 'auto', rate: 0.9, autoAdvance: true, voiceByLang: {} };
    }
    const parsed = JSON.parse(raw) as Partial<SavedTtsPrefs>;
    return {
      preference:
        parsed.preference === 'online' ||
          parsed.preference === 'offline' ||
          parsed.preference === 'auto'
          ? parsed.preference
          : 'auto',
      rate:
        typeof parsed.rate === 'number' && parsed.rate >= 0.7 && parsed.rate <= 1.25
          ? parsed.rate
          : 0.9,
      autoAdvance: parsed.autoAdvance !== false,
      voiceByLang: parsed.voiceByLang ?? {},
    };
  } catch {
    return { preference: 'auto', rate: 0.9, autoAdvance: true, voiceByLang: {} };
  }
}

export const PrayerAudioPlayer: React.FC<PrayerAudioPlayerProps> = ({
  language,
  stepKey,
  spokenText,
  canAdvance,
  onAdvanceNext,
  isRosaryMode = true,
  playAllActive = false,
  autoStartToken = 0,
  onStartPlayAll,
  onStopPlayAll,
  relaxingMusicEnabled = false,
  onToggleRelaxingMusic,
}) => {
  const pack = LANGUAGE_PACKS[language];
  const supported = isTtsSupported();

  const initialPrefs = useMemo(() => loadTtsPrefs(), []);
  const [preference, setPreference] = useState<TtsEnginePreference>(
    initialPrefs.preference
  );
  const [rate, setRate] = useState<number>(initialPrefs.rate);
  const [autoAdvance, setAutoAdvance] = useState<boolean>(initialPrefs.autoAdvance);
  const [voiceByLang, setVoiceByLang] = useState<
    Partial<Record<RosaryLanguage, string>>
  >(initialPrefs.voiceByLang);

  const [voicesVersion, setVoicesVersion] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);

  const continuousActiveRef = useRef<boolean>(false);
  const advanceTimerRef = useRef<number | null>(null);
  const lastSpokenStepRef = useRef<string>('');
  const onAdvanceNextRef = useRef(onAdvanceNext);
  const canAdvanceRef = useRef(canAdvance);
  const autoAdvanceRef = useRef(autoAdvance);

  onAdvanceNextRef.current = onAdvanceNext;
  canAdvanceRef.current = canAdvance;
  autoAdvanceRef.current = autoAdvance;

  // Save TTS preferences locally
  useEffect(() => {
    try {
      const data: SavedTtsPrefs = { preference, rate, autoAdvance, voiceByLang };
      window.localStorage.setItem(TTS_PREFS_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage error
    }
  }, [preference, rate, autoAdvance, voiceByLang]);

  // Listen for browser voices loading asynchronously
  useEffect(() => {
    if (!supported) return;
    const refresh = () => setVoicesVersion((v) => v + 1);
    refresh();
    window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
    const fallbackTimer = window.setTimeout(refresh, 400);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', refresh);
      window.clearTimeout(fallbackTimer);
    };
  }, [supported]);

  // Stop speech cleanly on unmount
  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
      continuousActiveRef.current = false;
      prayerTts.stop();
    };
  }, []);

  const availableVoices: ClassifiedVoice[] = useMemo(() => {
    void voicesVersion;
    return getClassifiedVoicesForLanguage(language, preference);
  }, [language, preference, voicesVersion]);

  const selectedVoiceId = voiceByLang[language] ?? '';
  const resolvedVoice =
    availableVoices.find((v) => v.id === selectedVoiceId) ?? availableVoices[0];

  const clearPendingAdvance = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  const handleStop = () => {
    clearPendingAdvance();
    continuousActiveRef.current = false;
    setIsPlaying(false);
    setIsPaused(false);
    prayerTts.stop();
    if (playAllActive) {
      onStopPlayAll?.();
    }
  };

  const speakCurrentStep = (textToSpeak: string, forStepKey: string) => {
    clearPendingAdvance();
    lastSpokenStepRef.current = forStepKey;
    setIsPlaying(true);
    setIsPaused(false);

    prayerTts.speak({
      text: textToSpeak,
      language,
      preference,
      preferredVoiceId: selectedVoiceId,
      rate,
      pitch: 0.98,
      onEnd: () => {
        if (
          continuousActiveRef.current &&
          autoAdvanceRef.current &&
          canAdvanceRef.current
        ) {
          advanceTimerRef.current = window.setTimeout(() => {
            if (continuousActiveRef.current) {
              onAdvanceNextRef.current();
            }
          }, 950);
        } else {
          continuousActiveRef.current = false;
          setIsPlaying(false);
          setIsPaused(false);
        }
      },
      onError: () => {
        continuousActiveRef.current = false;
        setIsPlaying(false);
        setIsPaused(false);
      },
    });
  };

  // When bead/step changes while continuous narration is active, automatically recite the new bead
  useEffect(() => {
    if (!continuousActiveRef.current || !isPlaying || isPaused) return;
    if (lastSpokenStepRef.current === stepKey) return;
    speakCurrentStep(spokenText, stepKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepKey, spokenText, isPlaying, isPaused]);

  // Auto-start recitation when Play All starts or mounts a new part (e.g. after 30 min Silence -> Luminous)
  const lastAutoTokenRef = useRef<number>(0);
  useEffect(() => {
    if (autoStartToken > 0 && autoStartToken !== lastAutoTokenRef.current) {
      lastAutoTokenRef.current = autoStartToken;
      continuousActiveRef.current = true;
      setAutoAdvance(true);
      autoAdvanceRef.current = true;
      speakCurrentStep(spokenText, stepKey);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartToken]);

  const handlePlaySingle = () => {
    if (!supported) return;
    if (playAllActive) {
      onStopPlayAll?.();
    }
    if (isPlaying && !isPaused) {
      clearPendingAdvance();
      prayerTts.pause();
      setIsPaused(true);
      return;
    }
    if (isPlaying && isPaused) {
      prayerTts.resume();
      setIsPaused(false);
      return;
    }
    continuousActiveRef.current = true;
    speakCurrentStep(spokenText, stepKey);
  };

  const handlePlayAllClick = () => {
    if (!supported) return;
    if (playAllActive && isPlaying && !isPaused) {
      clearPendingAdvance();
      prayerTts.pause();
      setIsPaused(true);
      return;
    }
    if (playAllActive && isPlaying && isPaused) {
      prayerTts.resume();
      setIsPaused(false);
      return;
    }
    setAutoAdvance(true);
    autoAdvanceRef.current = true;
    continuousActiveRef.current = true;
    onStartPlayAll?.();
  };

  if (!supported) {
    return (
      <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-950/50 px-3.5 py-2.5 text-xs text-stone-500 dark:text-stone-400">
        {pack.tts.unsupported}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-950/55 p-3 space-y-2.5">
      {/* Main compact playback bar with Single Part & All Parts buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          {/* Przycisk 1: Odtwórz pojedynczą część */}
          <button
            type="button"
            onClick={handlePlaySingle}
            className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0 ${isPlaying && !isPaused && !playAllActive
                ? 'bg-amber-700 text-white hover:bg-amber-800 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400'
                : 'bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-950 dark:hover:bg-stone-200'
              }`}
          >
            {isPlaying && !isPaused && !playAllActive ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                {pack.tts.pause}
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                {isPaused && !playAllActive
                  ? pack.tts.resume
                  : language === 'pl'
                    ? 'Odtwórz część'
                    : language === 'la'
                      ? 'Recita partem'
                      : 'Play Part'}
              </>
            )}
          </button>

          {/* Przycisk 2: Odtwórz wszystkie części automatycznie (+ 30 min ciszy) */}
          {isRosaryMode && onStartPlayAll && (
            <button
              type="button"
              onClick={handlePlayAllClick}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0 ${playAllActive && isPlaying && !isPaused
                  ? 'bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-500 dark:text-stone-950'
                  : 'bg-amber-700 text-white hover:bg-amber-800 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400'
                }`}
              title={
                language === 'pl'
                  ? 'Odtwarzaj automatycznie wszystkie części różańca po kolei wraz ze stoperem 30 minut ciszy'
                  : 'Automatically play all Rosary parts in sequence including 30-minute Silence timer'
              }
            >
              {playAllActive && isPlaying && !isPaused ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>{language === 'pl' ? 'Pauza (całość)' : 'Pause (All)'}</span>
                </>
              ) : (
                <>
                  <ListVideo className="w-3.5 h-3.5" />
                  <span>
                    {language === 'pl'
                      ? 'Cała Nowenna (5 części + 30 min ciszy)'
                      : language === 'la'
                        ? 'Tota Novena (V partes + XXX min)'
                        : 'Full Novena (5 Parts + 30m Silence)'}
                  </span>
                </>
              )}
            </button>
          )}

          {(isPlaying || playAllActive) && (
            <button
              type="button"
              onClick={handleStop}
              aria-label={pack.tts.stop}
              className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] px-2.5 rounded-lg text-xs font-medium border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-200/70 dark:hover:bg-stone-800 transition-colors cursor-pointer shrink-0"
            >
              <Square className="w-3.5 h-3.5" />
            </button>
          )}

          <div className="min-w-0 pl-0.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-800 dark:text-stone-200 truncate">
              <Volume2 className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
              <span className="truncate">
                {isPlaying
                  ? isPaused
                    ? pack.tts.paused
                    : playAllActive
                      ? language === 'pl'
                        ? 'Odtwarzanie całości (wszystkie części)'
                        : 'Playing all parts'
                      : pack.tts.speaking
                  : pack.tts.title}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-stone-500 dark:text-stone-400 truncate">
              {resolvedVoice?.isOnlineAi ? (
                <Wifi className="w-3 h-3 shrink-0" />
              ) : (
                <WifiOff className="w-3 h-3 shrink-0" />
              )}
              <span className="truncate">
                {resolvedVoice
                  ? `${resolvedVoice.isOnlineAi ? pack.tts.onlineTag : pack.tts.offlineTag} · ${resolvedVoice.name}`
                  : pack.tts.modeAuto}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowSettings((v) => !v)}
          className={`inline-flex items-center gap-1.5 min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer shrink-0 ${showSettings
              ? 'border-amber-700/50 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/35 dark:text-amber-200'
              : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{pack.tts.settings}</span>
        </button>
      </div>

      {/* Checkbox: Muzyka relaksacyjna w części ciszy */}
      {isRosaryMode && onToggleRelaxingMusic && (
        <label className="flex items-center gap-2 pt-1.5 border-t border-stone-200/70 dark:border-stone-800/80 text-xs text-stone-700 dark:text-stone-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={relaxingMusicEnabled}
            onChange={(e) => onToggleRelaxingMusic(e.target.checked)}
            className="w-4 h-4 rounded accent-amber-700 dark:accent-amber-500 cursor-pointer"
          />
          <Music className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
          <span>
            {language === 'pl'
              ? 'Muzyka relaksacyjna w części ciszy (30 min)'
              : language === 'la'
                ? 'Musica contemplativa in silentio (XXX min)'
                : 'Relaxing music in Silence part (30 min)'}
          </span>
        </label>
      )}

      {/* Checkbox: Muzyka relaksacyjna w części ciszy */}
      {isRosaryMode && onToggleRelaxingMusic && (
        <label className="flex items-center gap-2 pt-1.5 border-t border-stone-200/70 dark:border-stone-800/80 text-xs text-stone-700 dark:text-stone-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={relaxingMusicEnabled}
            onChange={(e) => onToggleRelaxingMusic(e.target.checked)}
            className="w-4 h-4 rounded accent-amber-700 dark:accent-amber-500 cursor-pointer"
          />
          <Music className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
          <span>
            {language === 'pl'
              ? 'Muzyka relaksacyjna w części ciszy (30 min)'
              : language === 'la'
              ? 'Musica contemplativa in silentio (XXX min)'
              : 'Relaxing music in Silence part (30 min)'}
          </span>
        </label>
      )}

      {/* Expandable Voice Engine (Auto / AI Online / Offline), Voice Picker, Speed & Auto-Advance */}
      {showSettings && (
        <div className="pt-2.5 border-t border-stone-200 dark:border-stone-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-stone-600 dark:text-stone-400">
              {pack.tts.modeLabel}
            </span>
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-stone-200/80 dark:bg-stone-800">
              {(
                [
                  ['auto', pack.tts.modeAuto],
                  ['online', pack.tts.modeOnline],
                  ['offline', pack.tts.modeOffline],
                ] as Array<[TtsEnginePreference, string]>
              ).map(([prefKey, label]) => (
                <button
                  key={prefKey}
                  type="button"
                  onClick={() => {
                    setPreference(prefKey);
                    setVoiceByLang((prev) => ({ ...prev, [language]: '' }));
                  }}
                  className={`min-h-[32px] px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${preference === prefKey
                      ? 'bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 shadow-xs'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                    }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="tts-voice-select"
              className="block text-xs font-medium text-stone-600 dark:text-stone-400"
            >
              {pack.tts.voiceLabel}
            </label>
            <select
              id="tts-voice-select"
              value={selectedVoiceId}
              onChange={(e) =>
                setVoiceByLang((prev) => ({ ...prev, [language]: e.target.value }))
              }
              className="w-full min-h-[38px] px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs text-stone-800 dark:text-stone-200"
            >
              <option value="">{pack.tts.voiceAutoOption}</option>
              {availableVoices.map((v) => (
                <option key={v.id} value={v.id}>
                  [{v.isOnlineAi ? pack.tts.onlineTag : pack.tts.offlineTag}] {v.name} (
                  {v.lang})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-stone-600 dark:text-stone-400">
              {pack.tts.rateLabel}
            </span>
            <div className="flex items-center gap-1">
              {RATE_OPTIONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRate(r)}
                  className={`min-h-[32px] px-2 py-1 rounded-md font-mono text-xs border transition-colors cursor-pointer ${Math.abs(rate - r) < 0.02
                      ? 'bg-stone-900 text-stone-50 border-stone-900 dark:bg-amber-500 dark:text-stone-950 dark:border-amber-500'
                      : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                    }`}
                >
                  {r.toFixed(2).replace(/\.00$/, '')}×
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between gap-2 text-xs text-stone-700 dark:text-stone-300 cursor-pointer pt-0.5">
            <span>{pack.tts.autoAdvance}</span>
            <input
              type="checkbox"
              checked={autoAdvance}
              onChange={(e) => setAutoAdvance(e.target.checked)}
              className="w-4 h-4 accent-amber-700 dark:accent-amber-500 cursor-pointer"
            />
          </label>

          <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-relaxed">
            {pack.tts.noKeyHint}
          </p>
        </div>
      )}
    </div>
  );
};
