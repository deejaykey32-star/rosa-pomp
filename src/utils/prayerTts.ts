import { RosaryLanguage } from '../types/rosary';

export type TtsEnginePreference = 'auto' | 'online' | 'offline';

export interface ClassifiedVoice {
  id: string;
  voice: SpeechSynthesisVoice;
  name: string;
  lang: string;
  isOnlineAi: boolean;
  isOfflineLocal: boolean;
  qualityScore: number;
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

export function isTtsSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

/**
 * Classifies a Web Speech API voice into AI/Neural Online vs Offline Local
 * and computes a naturalness score for contemplative prayer recitation.
 */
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
  };
}

/**
 * Maps app prayer language to preferred BCP-47 voice prefixes.
 * Note: browsers rarely ship dedicated Latin ('la') voices, so Italian ('it')
 * is the authentic ecclesiastical pronunciation fallback, followed by Polish.
 */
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
  if (!isTtsSupported()) return [];
  const raw = window.speechSynthesis.getVoices();
  if (!raw || raw.length === 0) return [];

  const prefixes = getPreferredLangPrefixes(language);
  const all = raw.map(classifyVoice);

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

  const matched = all.filter((v) => langMatchRank(v.lang) > 0);
  const pool = matched.length > 0 ? matched : all;

  let filtered = pool;
  if (preference === 'online') {
    const onlineOnly = pool.filter((v) => v.isOnlineAi);
    if (onlineOnly.length > 0) filtered = onlineOnly;
  } else if (preference === 'offline') {
    const offlineOnly = pool.filter((v) => v.isOfflineLocal);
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
      // Auto: prefer online AI if browser is online, else prefer offline local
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

/**
 * Splits long prayer texts (e.g., Apostles' Creed or Pompeian Closing Prayer)
 * into clean sentence chunks so Chrome/Edge/Safari SpeechSynthesis never stalls mid-prayer.
 */
export function splitPrayerIntoChunks(text: string, maxLen = 190): string[] {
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
        // Fallback split on commas if a single liturgical sentence is very long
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
  return chunks;
}

class PrayerTtsController {
  private sessionId = 0;

  stop(): void {
    this.sessionId += 1;
    if (isTtsSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser cancel quirk
      }
    }
  }

  pause(): void {
    if (isTtsSupported()) {
      try {
        window.speechSynthesis.pause();
      } catch {
        // Ignore
      }
    }
  }

  resume(): void {
    if (isTtsSupported()) {
      try {
        window.speechSynthesis.resume();
      } catch {
        // Ignore
      }
    }
  }

  speak(options: TtsSpeakOptions): void {
    if (!isTtsSupported()) {
      options.onError?.();
      return;
    }

    const chunks = splitPrayerIntoChunks(options.text);
    if (chunks.length === 0) {
      options.onEnd?.();
      return;
    }

    this.sessionId += 1;
    const activeSession = this.sessionId;

    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }

    const candidates = getClassifiedVoicesForLanguage(
      options.language,
      options.preference
    );
    const chosen =
      (options.preferredVoiceId
        ? candidates.find((v) => v.id === options.preferredVoiceId)
        : undefined) ?? candidates[0];

    let idx = 0;

    const speakNext = () => {
      if (activeSession !== this.sessionId) return;
      if (idx >= chunks.length) {
        options.onEnd?.();
        return;
      }

      const utter = new SpeechSynthesisUtterance(chunks[idx]);
      if (chosen) {
        utter.voice = chosen.voice;
        utter.lang = chosen.lang;
      } else {
        utter.lang = getBcp47ForLanguage(options.language);
      }
      utter.rate = Math.min(1.3, Math.max(0.65, options.rate));
      utter.pitch = Math.min(1.2, Math.max(0.8, options.pitch));

      if (idx === 0) {
        utter.onstart = () => {
          if (activeSession === this.sessionId) {
            options.onStart?.();
          }
        };
      }

      utter.onend = () => {
        if (activeSession !== this.sessionId) return;
        idx += 1;
        speakNext();
      };

      utter.onerror = (ev) => {
        if (activeSession !== this.sessionId) return;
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

    // Tiny micro-delay ensures cancel() finishes cleanly on Safari/Chrome
    window.setTimeout(() => {
      if (activeSession === this.sessionId) {
        speakNext();
      }
    }, 35);
  }
}

export const prayerTts = new PrayerTtsController();
