import { RosaryLanguage } from '../types/rosary';

export type TtsEnginePreference = 'auto' | 'online' | 'offline';

export interface ClassifiedVoice {
  id: string;
  voice?: SpeechSynthesisVoice;
  name: string;
  lang: string;
  isOnlineAi: boolean;
  isOfflineLocal: boolean;
  qualityScore: number;
  kind: 'cloud-ai' | 'local-preset' | 'browser';
  pitchFactor?: number;
  rateFactor?: number;
  desiredGender?: 'male' | 'female';
}

export interface TtsSpeakOptions {
  text: string;
  language: RosaryLanguage;
  preference: TtsEnginePreference;
  preferredVoiceId: string; // '' means automatic best voice
  rate: number; // 0.7..1.25
  pitch: number; // 0.85..1.15
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

/**
 * 6 darmowych polskich lektorów AI Online (bez klucza API, przez darmowy endpoint /api/tts)
 * + profile dla EN i LA.
 */
const FREE_CLOUD_VOICES: Record<RosaryLanguage, ClassifiedVoice[]> = {
  pl: [
    {
      id: 'cloud:pl-AI-Jan',
      name: 'Jan ♂ — AI Online (głęboki, kontemplacyjny)',
      lang: 'pl-PL',
      isOnlineAi: true,
      isOfflineLocal: false,
      qualityScore: 220,
      kind: 'cloud-ai',
      pitchFactor: 0.92,
      rateFactor: 1.0,
      desiredGender: 'male',
    },
    {
      id: 'cloud:pl-AI-Piotr',
      name: 'Piotr ♂ — AI Online (klasztorny, uroczysty)',
      lang: 'pl-PL',
      isOnlineAi: true,
      isOfflineLocal: false,
      qualityScore: 215,
      kind: 'cloud-ai',
      pitchFactor: 0.85,
      rateFactor: 0.97,
      desiredGender: 'male',
    },
    {
      id: 'cloud:pl-AI-Tomasz',
      name: 'Tomasz ♂ — AI Online (ciepły, lektorski)',
      lang: 'pl-PL',
      isOnlineAi: true,
      isOfflineLocal: false,
      qualityScore: 210,
      kind: 'cloud-ai',
      pitchFactor: 0.96,
      rateFactor: 1.0,
      desiredGender: 'male',
    },
    {
      id: 'cloud:pl-AI-Ewa',
      name: 'Ewa ♀ — AI Online (spokojna, ciepła)',
      lang: 'pl-PL',
      isOnlineAi: true,
      isOfflineLocal: false,
      qualityScore: 208,
      kind: 'cloud-ai',
      pitchFactor: 1.04,
      rateFactor: 1.0,
      desiredGender: 'female',
    },
    {
      id: 'cloud:pl-AI-Maria',
      name: 'Maria ♀ — AI Online (jasna, modlitewna)',
      lang: 'pl-PL',
      isOnlineAi: true,
      isOfflineLocal: false,
      qualityScore: 205,
      kind: 'cloud-ai',
      pitchFactor: 1.11,
      rateFactor: 0.99,
      desiredGender: 'female',
    },
    {
      id: 'cloud:pl-AI-Zofia',
      name: 'Zofia ♀ — AI Online (łagodna, delikatna)',
      lang: 'pl-PL',
      isOnlineAi: true,
      isOfflineLocal: false,
      qualityScore: 202,
      kind: 'cloud-ai',
      pitchFactor: 1.01,
      rateFactor: 0.98,
      desiredGender: 'female',
    },
  ],
  en: [
    {
      id: 'cloud:en-AI-David',
      name: 'David ♂ — AI Online (warm, contemplative)',
      lang: 'en-US',
      isOnlineAi: true,
      isOfflineLocal: false,
      qualityScore: 210,
      kind: 'cloud-ai',
      pitchFactor: 0.92,
      rateFactor: 1.0,
      desiredGender: 'male',
    },
    {
      id: 'cloud:en-AI-Emma',
      name: 'Emma ♀ — AI Online (gentle, clear)',
      lang: 'en-US',
      isOnlineAi: true,
      isOfflineLocal: false,
      qualityScore: 205,
      kind: 'cloud-ai',
      pitchFactor: 1.05,
      rateFactor: 1.0,
      desiredGender: 'female',
    },
  ],
  la: [
    {
      id: 'cloud:la-AI-Marcus',
      name: 'Marcus ♂ — AI Online (ecclesiasticus)',
      lang: 'it-IT',
      isOnlineAi: true,
      isOfflineLocal: false,
      qualityScore: 210,
      kind: 'cloud-ai',
      pitchFactor: 0.9,
      rateFactor: 0.96,
      desiredGender: 'male',
    },
    {
      id: 'cloud:la-AI-Benedicta',
      name: 'Benedicta ♀ — AI Online (serena)',
      lang: 'it-IT',
      isOnlineAi: true,
      isOfflineLocal: false,
      qualityScore: 205,
      kind: 'cloud-ai',
      pitchFactor: 1.06,
      rateFactor: 0.96,
      desiredGender: 'female',
    },
  ],
};

/**
 * 4 darmowe polskie profile lektorów Offline (działają bez internetu i bez klucza API)
 */
const FREE_OFFLINE_PRESETS_PL: ClassifiedVoice[] = [
  {
    id: 'local-preset:pl-offline-marek',
    name: 'Br. Marek ♂ — Offline (głęboki, spokojny)',
    lang: 'pl-PL',
    isOnlineAi: false,
    isOfflineLocal: true,
    qualityScore: 140,
    kind: 'local-preset',
    pitchFactor: 0.85,
    rateFactor: 0.94,
    desiredGender: 'male',
  },
  {
    id: 'local-preset:pl-offline-pawel',
    name: 'Ks. Paweł ♂ — Offline (wyraźny, równy)',
    lang: 'pl-PL',
    isOnlineAi: false,
    isOfflineLocal: true,
    qualityScore: 138,
    kind: 'local-preset',
    pitchFactor: 0.94,
    rateFactor: 1.0,
    desiredGender: 'male',
  },
  {
    id: 'local-preset:pl-offline-anna',
    name: 'S. Anna ♀ — Offline (ciepła, łagodna)',
    lang: 'pl-PL',
    isOnlineAi: false,
    isOfflineLocal: true,
    qualityScore: 136,
    kind: 'local-preset',
    pitchFactor: 1.07,
    rateFactor: 0.97,
    desiredGender: 'female',
  },
  {
    id: 'local-preset:pl-offline-klara',
    name: 'Klara ♀ — Offline (jasna, delikatna)',
    lang: 'pl-PL',
    isOnlineAi: false,
    isOfflineLocal: true,
    qualityScore: 134,
    kind: 'local-preset',
    pitchFactor: 1.15,
    rateFactor: 1.0,
    desiredGender: 'female',
  },
];

const FEMALE_NAME_RE = /female|ewa|maria|paulina|zosia|zofia|anna|agata|monika|klara|samantha|emma|sarah|elena|chiara/i;
const MALE_NAME_RE = /male|jan|piotr|adam|marek|paweł|pawel|krzysztof|tomasz|david|james|marco|marcus/i;

export function isTtsSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const hasWebSpeech =
    'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  const hasWebAudio =
    typeof AudioContext !== 'undefined' ||
    typeof (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext !==
      'undefined';
  return hasWebSpeech || hasWebAudio;
}

export function classifyVoice(voice: SpeechSynthesisVoice): ClassifiedVoice {
  const nameLower = voice.name.toLowerCase();
  const isNeuralKeyword =
    nameLower.includes('natural') ||
    nameLower.includes('neural') ||
    nameLower.includes('online') ||
    nameLower.includes('google') ||
    nameLower.includes('wavenet') ||
    nameLower.includes('siri') ||
    nameLower.includes('enhanced') ||
    nameLower.includes('premium');

  const isOnlineAi = !voice.localService || isNeuralKeyword;
  const isOfflineLocal = voice.localService;

  let score = 10;
  if (nameLower.includes('natural')) score += 60;
  if (nameLower.includes('neural')) score += 55;
  if (nameLower.includes('online')) score += 45;
  if (nameLower.includes('google')) score += 40;
  if (nameLower.includes('siri') || nameLower.includes('premium') || nameLower.includes('enhanced')) {
    score += 35;
  }
  if (!voice.localService) score += 20;
  if (voice.default) score += 5;

  return {
    id: `${voice.voiceURI}::${voice.name}::${voice.lang}`,
    voice,
    name: voice.name,
    lang: voice.lang,
    isOnlineAi,
    isOfflineLocal,
    qualityScore: score,
    kind: 'browser',
  };
}

export function getPreferredLangPrefixes(language: RosaryLanguage): string[] {
  if (language === 'pl') return ['pl'];
  if (language === 'en') return ['en-gb', 'en-us', 'en'];
  return ['la', 'it', 'pl', 'es'];
}

export function getBcp47ForLanguage(language: RosaryLanguage): string {
  if (language === 'pl') return 'pl-PL';
  if (language === 'en') return 'en-US';
  return 'it-IT';
}

export function getClassifiedVoicesForLanguage(
  language: RosaryLanguage,
  preference: TtsEnginePreference
): ClassifiedVoice[] {
  const prefixes = getPreferredLangPrefixes(language);
  const raw =
    typeof window !== 'undefined' && 'speechSynthesis' in window
      ? window.speechSynthesis.getVoices()
      : [];

  const langMatchRank = (langTag: string): number => {
    const lower = langTag.toLowerCase().replace('_', '-');
    for (let i = 0; i < prefixes.length; i++) {
      const p = prefixes[i];
      if (lower === p || lower.startsWith(`${p}-`)) {
        return prefixes.length - i;
      }
    }
    return 0;
  };

  const browserAll = (raw ?? []).map(classifyVoice);
  const browserMatched = browserAll.filter((v) => langMatchRank(v.lang) > 0);
  const browserPool = browserMatched.length > 0 ? browserMatched : browserAll.slice(0, 6);

  const cloudVoices = FREE_CLOUD_VOICES[language] ?? [];
  const offlinePresets = language === 'pl' ? FREE_OFFLINE_PRESETS_PL : [];

  const combined: ClassifiedVoice[] = [...cloudVoices, ...browserPool, ...offlinePresets];

  let filtered = combined;
  if (preference === 'online') {
    const onlineOnly = combined.filter((v) => v.isOnlineAi);
    if (onlineOnly.length > 0) filtered = onlineOnly;
  } else if (preference === 'offline') {
    const offlineOnly = combined.filter((v) => v.isOfflineLocal);
    if (offlineOnly.length > 0) filtered = offlineOnly;
  }

  return [...filtered].sort((a, b) => {
    const rankDiff = langMatchRank(b.lang) - langMatchRank(a.lang);
    if (rankDiff !== 0) return rankDiff;
    if (preference === 'offline') {
      if (a.isOfflineLocal !== b.isOfflineLocal) return a.isOfflineLocal ? -1 : 1;
    } else if (preference === 'online') {
      if (a.isOnlineAi !== b.isOnlineAi) return a.isOnlineAi ? -1 : 1;
    } else {
      const navigatorOnline =
        typeof navigator === 'undefined' ? true : navigator.onLine !== false;
      if (navigatorOnline && a.isOnlineAi !== b.isOnlineAi) {
        return a.isOnlineAi ? -1 : 1;
      }
      if (!navigatorOnline && a.isOfflineLocal !== b.isOfflineLocal) {
        return a.isOfflineLocal ? -1 : 1;
      }
    }
    return b.qualityScore - a.qualityScore;
  });
}

function pickLocalBrowserVoice(
  language: RosaryLanguage,
  desiredGender?: 'male' | 'female'
): SpeechSynthesisVoice | undefined {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
  const raw = window.speechSynthesis.getVoices();
  if (!raw || raw.length === 0) return undefined;

  const prefixes = getPreferredLangPrefixes(language);
  const matching = raw.filter((v) => {
    const lower = v.lang.toLowerCase().replace('_', '-');
    return prefixes.some((p) => lower === p || lower.startsWith(`${p}-`));
  });
  const pool = matching.length > 0 ? matching : raw;

  if (desiredGender === 'female') {
    const f = pool.find((v) => FEMALE_NAME_RE.test(v.name) && !MALE_NAME_RE.test(v.name));
    if (f) return f;
  } else if (desiredGender === 'male') {
    const m = pool.find((v) => MALE_NAME_RE.test(v.name) && !FEMALE_NAME_RE.test(v.name));
    if (m) return m;
  }

  return pool.find((v) => v.localService) ?? pool[0];
}

export function splitPrayerIntoChunks(text: string, maxLen = 185): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const sentences = cleaned.match(/[^.!?…;]+[.!?…;]*\s*/g) ?? [cleaned];
  const chunks: string[] = [];
  let current = '';

  for (const rawSentence of sentences) {
    const s = rawSentence.trim();
    if (!s) continue;
    if ((current + ' ' + s).trim().length <= maxLen) {
      current = (current ? current + ' ' : '') + s;
    } else {
      if (current) chunks.push(current);
      if (s.length <= maxLen) {
        current = s;
      } else {
        const clauses = s.split(/(?<=,)\s+/);
        let sub = '';
        for (const c of clauses) {
          if ((sub + ' ' + c).trim().length <= maxLen) {
            sub = (sub ? sub + ' ' : '') + c;
          } else {
            if (sub) chunks.push(sub);
            sub = c;
          }
        }
        current = sub;
      }
    }
  }
  if (current) chunks.push(current);

  const deduped: string[] = [];
  for (const c of chunks) {
    const t = c.trim();
    if (!t) continue;
    const prev = deduped.length > 0 ? deduped[deduped.length - 1] : '';
    if (t.toLowerCase() !== prev.toLowerCase()) {
      deduped.push(t);
    }
  }
  return deduped;
}

function concatenateAudioBuffers(ctx: AudioContext, buffers: AudioBuffer[]): AudioBuffer {
  if (buffers.length === 1) return buffers[0];
  const numChannels = buffers[0].numberOfChannels;
  const sampleRate = buffers[0].sampleRate;
  const totalLength = buffers.reduce((sum, b) => sum + b.length, 0);
  const out = ctx.createBuffer(numChannels, totalLength, sampleRate);
  for (let ch = 0; ch < numChannels; ch++) {
    const data = out.getChannelData(ch);
    let offset = 0;
    for (const b of buffers) {
      const srcCh = Math.min(ch, b.numberOfChannels - 1);
      data.set(b.getChannelData(srcCh), offset);
      offset += b.length;
    }
  }
  return out;
}

class PrayerTtsController {
  private sessionId = 0;
  private audioCtx: AudioContext | null = null;
  private currentSource: AudioBufferSourceNode | null = null;
  private activeUtterance: SpeechSynthesisUtterance | null = null;

  private ensureAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.audioCtx || this.audioCtx.state === 'closed') {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume();
      }
      return this.audioCtx;
    } catch {
      return null;
    }
  }

  stop(): void {
    this.sessionId += 1;
    this.activeUtterance = null;
    if (this.currentSource) {
      try {
        this.currentSource.onended = null;
        this.currentSource.stop();
      } catch {
        // ignore
      }
      this.currentSource = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser cancel quirk
      }
    }
  }

  pause(): void {
    if (this.audioCtx && this.audioCtx.state === 'running' && this.currentSource) {
      try {
        void this.audioCtx.suspend();
      } catch {
        // ignore
      }
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.pause();
      } catch {
        // Ignore
      }
    }
  }

  resume(): void {
    if (this.audioCtx && this.audioCtx.state === 'suspended' && this.currentSource) {
      try {
        void this.audioCtx.resume();
      } catch {
        // ignore
      }
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.resume();
      } catch {
        // Ignore
      }
    }
  }

  private async speakViaCloudAi(
    text: string,
    chosen: ClassifiedVoice,
    options: TtsSpeakOptions,
    activeSession: number
  ): Promise<boolean> {
    const ctx = this.ensureAudioContext();
    if (!ctx) return false;

    const langCode = options.language === 'la' ? 'it' : options.language;
    const segments = splitPrayerIntoChunks(text, 600);
    const decodedBuffers: AudioBuffer[] = [];

    for (const seg of segments) {
      if (activeSession !== this.sessionId) return true;
      try {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 16000);
        const res = await fetch('https://wnr365.pages.dev/api/tts', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          signal: controller.signal,
          body: JSON.stringify({
            text: seg,
            voiceId: chosen.id.replace(/^cloud:/, ''),
            lang: langCode,
            rate: options.rate,
            format: 'json',
          }),
        });
        window.clearTimeout(timeoutId);
        if (!res.ok) return false;
        const data = (await res.json()) as { chunks?: string[] };
        if (!data.chunks || data.chunks.length === 0) return false;
        for (const b64 of data.chunks) {
          if (activeSession !== this.sessionId) return true;
          const bin = atob(b64);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          const decoded = await ctx.decodeAudioData(bytes.buffer.slice(0));
          decodedBuffers.push(decoded);
        }
      } catch {
        return false;
      }
    }

    if (activeSession !== this.sessionId) return true;
    if (decodedBuffers.length === 0) return false;

    const fullBuffer = concatenateAudioBuffers(ctx, decodedBuffers);
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    if (activeSession !== this.sessionId) return true;

    const source = ctx.createBufferSource();
    source.buffer = fullBuffer;
    const pitchFactor = chosen.pitchFactor ?? 1.0;
    const rateFactor = chosen.rateFactor ?? 1.0;
    source.playbackRate.value = Math.max(0.65, Math.min(1.45, options.rate * rateFactor * pitchFactor));

    source.connect(ctx.destination);
    this.currentSource = source;

    let ended = false;
    source.onended = () => {
      if (ended || activeSession !== this.sessionId) return;
      ended = true;
      this.currentSource = null;
      options.onEnd?.();
    };

    options.onStart?.();
    source.start(0);
    return true;
  }

  private speakViaBrowserSpeech(
    text: string,
    chosen: ClassifiedVoice | undefined,
    options: TtsSpeakOptions,
    activeSession: number
  ): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      options.onError?.();
      return;
    }
    const chunks = splitPrayerIntoChunks(text);
    if (chunks.length === 0) {
      options.onEnd?.();
      return;
    }

    const resolvedNativeVoice =
      chosen?.voice ?? pickLocalBrowserVoice(options.language, chosen?.desiredGender);

    let idx = 0;
    let finished = false;

    const speakNext = () => {
      if (activeSession !== this.sessionId) return;
      if (idx >= chunks.length) {
        if (finished) return;
        finished = true;
        this.activeUtterance = null;
        options.onEnd?.();
        return;
      }

      const utter = new SpeechSynthesisUtterance(chunks[idx]);
      this.activeUtterance = utter;
      if (resolvedNativeVoice) {
        utter.voice = resolvedNativeVoice;
        utter.lang = resolvedNativeVoice.lang;
      } else {
        utter.lang = getBcp47ForLanguage(options.language);
      }

      const effectiveRate = options.rate * (chosen?.rateFactor ?? 1.0);
      const effectivePitch = options.pitch * (chosen?.pitchFactor ?? 1.0);
      utter.rate = Math.min(1.35, Math.max(0.65, effectiveRate));
      utter.pitch = Math.min(1.25, Math.max(0.75, effectivePitch));

      let settled = false;

      if (idx === 0) {
        utter.onstart = () => {
          if (activeSession === this.sessionId) {
            options.onStart?.();
          }
        };
      }

      utter.onend = () => {
        if (settled || activeSession !== this.sessionId) return;
        settled = true;
        idx += 1;
        speakNext();
      };

      utter.onerror = (ev) => {
        if (settled || activeSession !== this.sessionId) return;
        settled = true;
        if (ev.error === 'interrupted' || ev.error === 'canceled') return;
        options.onError?.();
      };

      try {
        window.speechSynthesis.speak(utter);
      } catch {
        if (activeSession === this.sessionId) {
          options.onError?.();
        }
      }
    };

    window.setTimeout(speakNext, 40);
  }

  speak(options: TtsSpeakOptions): void {
    if (!isTtsSupported()) {
      options.onError?.();
      return;
    }

    const trimmed = (options.text || '').trim();
    if (!trimmed) {
      options.onEnd?.();
      return;
    }

    this.stop();
    const activeSession = this.sessionId;

    const candidates = getClassifiedVoicesForLanguage(
      options.language,
      options.preference
    );
    const chosen =
      (options.preferredVoiceId
        ? candidates.find((v) => v.id === options.preferredVoiceId)
        : undefined) ?? candidates[0];

    const isNavigatorOnline =
      typeof navigator === 'undefined' ? true : navigator.onLine !== false;

    if (chosen?.kind === 'cloud-ai' && isNavigatorOnline && options.preference !== 'offline') {
      void this.speakViaCloudAi(trimmed, chosen, options, activeSession).then((ok) => {
        if (!ok && activeSession === this.sessionId) {
          // Graceful fallback to offline local voice
          this.speakViaBrowserSpeech(trimmed, chosen, options, activeSession);
        }
      });
      return;
    }

    this.speakViaBrowserSpeech(trimmed, chosen, options, activeSession);
  }
}

export const prayerTts = new PrayerTtsController();
