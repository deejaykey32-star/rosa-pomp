import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Delete,
  EyeOff,
  Keyboard,
  Trash2,
} from 'lucide-react';
import { BeadKind, RosaryLanguage } from '../types/rosary';
import { LANGUAGE_PACKS } from '../data/rosaryData';

export type KeyboardAlphabet = 'pl' | 'gr' | 'en' | 'la';

export type KeyboardTarget =
  | { mode: 'selected' }
  | { mode: 'kind'; kind: BeadKind };

interface MultilingualKeyboardProps {
  uiLanguage: RosaryLanguage;
  disabled: boolean;
  target: KeyboardTarget;
  onChangeTarget: (target: KeyboardTarget) => void;
  selectedElementLabel: string;
  currentValue: string;
  isSelectedHidden: boolean;
  onInsertKey: (key: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onToggleNoLetter?: () => void;
  onNextBead?: () => void;
}

const ALPHABET_ORDER: KeyboardAlphabet[] = ['pl', 'gr', 'en', 'la'];

const ALPHABET_BADGES: Record<KeyboardAlphabet, string> = {
  pl: 'PL · ĄŻ',
  gr: 'GR · ΑΩ',
  en: 'EN · AZ',
  la: 'LA · ÆŒ',
};

interface KeyRow {
  keys: string[];
  accent?: boolean;
}

function getKeyboardRows(alphabet: KeyboardAlphabet, upper: boolean): KeyRow[] {
  if (alphabet === 'pl') {
    const diacritics = upper
      ? ['Ą', 'Ć', 'Ę', 'Ł', 'Ń', 'Ó', 'Ś', 'Ź', 'Ż']
      : ['ą', 'ć', 'ę', 'ł', 'ń', 'ó', 'ś', 'ź', 'ż'];
    const r1 = upper
      ? ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P']
      : ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'];
    const r2 = upper
      ? ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L']
      : ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'];
    const r3 = upper
      ? ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '✝', '1', '2', '3']
      : ['z', 'x', 'c', 'v', 'b', 'n', 'm', '✝', '1', '2', '3'];
    return [
      { keys: diacritics, accent: true },
      { keys: r1 },
      { keys: r2 },
      { keys: r3 },
    ];
  }

  if (alphabet === 'gr') {
    const r1 = upper
      ? ['Α', 'Β', 'Γ', 'Δ', 'Ε', 'Ζ', 'Η', 'Θ']
      : ['α', 'β', 'γ', 'δ', 'ε', 'ζ', 'η', 'θ'];
    const r2 = upper
      ? ['Ι', 'Κ', 'Λ', 'Μ', 'Ν', 'Ξ', 'Ο', 'Π']
      : ['ι', 'κ', 'λ', 'μ', 'ν', 'ξ', 'ο', 'π'];
    const r3 = upper
      ? ['Ρ', 'Σ', 'Τ', 'Υ', 'Φ', 'Χ', 'Ψ', 'Ω']
      : ['ρ', 'σ', 'ς', 'τ', 'υ', 'φ', 'χ', 'ψ', 'ω'];
    const sacred = ['ΑΩ', 'ΧΡ', 'ΙΧ', 'ΜΡ', 'ΘΥ', 'ΙΣ', 'ΧΣ', '☧', '✝'];
    return [
      { keys: r1 },
      { keys: r2 },
      { keys: r3 },
      { keys: sacred, accent: true },
    ];
  }

  if (alphabet === 'en') {
    const r1 = upper
      ? ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P']
      : ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'];
    const r2 = upper
      ? ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L']
      : ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'];
    const r3 = upper
      ? ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '✝']
      : ['z', 'x', 'c', 'v', 'b', 'n', 'm', '✝'];
    const nums = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
    return [{ keys: r1 }, { keys: r2 }, { keys: r3 }, { keys: nums, accent: true }];
  }

  // Classical & Liturgical Latin
  const r1 = upper
    ? ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I']
    : ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'];
  const r2 = upper
    ? ['K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S']
    : ['k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's'];
  const r3 = upper
    ? ['T', 'V', 'X', 'Y', 'Z', 'J', 'U', 'W']
    : ['t', 'v', 'x', 'y', 'z', 'j', 'u', 'w'];
  const special = upper
    ? ['Æ', 'Œ', '☧', '✝', 'I', 'II', 'III', 'IV', 'V']
    : ['æ', 'œ', '☧', '✝', 'i', 'ii', 'iii', 'iv', 'v'];
  return [{ keys: r1 }, { keys: r2 }, { keys: r3 }, { keys: special, accent: true }];
}

const BEAD_KIND_OPTIONS: BeadKind[] = [
  'cross',
  'large-intro',
  'small-intro',
  'large-mystery',
  'small-decade',
];

export const MultilingualKeyboard: React.FC<MultilingualKeyboardProps> = ({
  uiLanguage,
  disabled,
  target,
  onChangeTarget,
  selectedElementLabel,
  currentValue,
  isSelectedHidden,
  onInsertKey,
  onBackspace,
  onClear,
  onToggleNoLetter,
  onNextBead,
}) => {
  const pack = LANGUAGE_PACKS[uiLanguage];
  const [alphabet, setAlphabet] = useState<KeyboardAlphabet>('gr');
  const [upperCase, setUpperCase] = useState<boolean>(true);
  const [expanded, setExpanded] = useState<boolean>(true);

  const rows = getKeyboardRows(alphabet, upperCase);

  const targetValueString =
    target.mode === 'selected' ? 'selected' : `kind:${target.kind}`;

  const handleSelectTargetChange = (raw: string) => {
    if (raw === 'selected') {
      onChangeTarget({ mode: 'selected' });
    } else if (raw.startsWith('kind:')) {
      onChangeTarget({ mode: 'kind', kind: raw.slice(5) as BeadKind });
    }
  };

  return (
    <section
      aria-label={pack.editor.keyboardTitle}
      className="rounded-xl bg-stone-100/80 dark:bg-stone-950/75 border border-stone-200 dark:border-stone-800 p-3.5 sm:p-4 space-y-3"
    >
      {/* Header row: title + live value preview + collapse toggle */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Keyboard className="w-4 h-4 text-amber-800 dark:text-amber-400 shrink-0" />
          <h4 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100 truncate">
            {pack.editor.keyboardTitle}
          </h4>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {expanded ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              {pack.editor.keyboardHide}
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              {pack.editor.keyboardShow}
            </>
          )}
        </button>
      </div>

      {expanded && (
        <div className="space-y-3">
          {/* Target selector + live character display */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-stone-200/90 dark:border-stone-800">
            <div className="flex items-center gap-2 flex-1 min-w-[200px]">
              <label
                htmlFor="kbd-target-select"
                className="text-xs font-medium text-stone-500 dark:text-stone-400 whitespace-nowrap shrink-0"
              >
                {pack.editor.keyboardTargetLabel}:
              </label>
              <select
                id="kbd-target-select"
                value={targetValueString}
                onChange={(e) => handleSelectTargetChange(e.target.value)}
                className="flex-1 min-w-0 min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-amber-700 dark:focus:ring-amber-400"
              >
                <option value="selected">
                  {pack.editor.keyboardTargetSelected} ({selectedElementLabel})
                </option>
                {BEAD_KIND_OPTIONS.map((k) => (
                  <option key={k} value={`kind:${k}`}>
                    {pack.beadKinds[k]}
                  </option>
                ))}
              </select>
            </div>

            <div
              className="min-w-[52px] min-h-[38px] px-2.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 inline-flex items-center justify-center text-base font-bold text-stone-900 dark:text-stone-100"
              style={{ fontFamily: "'Plus Jakarta Sans', 'Noto Sans', sans-serif" }}
            >
              {disabled || (target.mode === 'selected' && isSelectedHidden)
                ? '—'
                : currentValue || '—'}
            </div>
          </div>

          {/* 4 Independent Alphabet Tabs: Polish, Greek, English, Latin */}
          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-stone-200/80 dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
            {ALPHABET_ORDER.map((alpha) => {
              const active = alphabet === alpha;
              return (
                <button
                  key={alpha}
                  type="button"
                  onClick={() => setAlphabet(alpha)}
                  className={`min-h-[40px] sm:min-h-[36px] px-1.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-amber-300 shadow-xs'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                  }`}
                >
                  <span className="hidden sm:inline">
                    {pack.editor.keyboardAlphabets[alpha]}
                  </span>
                  <span className="sm:hidden">{ALPHABET_BADGES[alpha]}</span>
                </button>
              );
            })}
          </div>

          {/* Tactile Key Grid */}
          <div className="space-y-1.5">
            {rows.map((row, rowIdx) => (
              <div
                key={`${alphabet}-${rowIdx}`}
                className="flex flex-wrap justify-center gap-1 sm:gap-1.5"
              >
                {row.keys.map((ch) => (
                  <button
                    key={`${alphabet}-${rowIdx}-${ch}`}
                    type="button"
                    disabled={disabled}
                    onClick={() => onInsertKey(ch)}
                    style={{
                      fontFamily: "'Plus Jakarta Sans', 'Noto Sans', sans-serif",
                    }}
                    className={`min-w-[34px] sm:min-w-[36px] min-h-[42px] sm:min-h-[38px] px-1.5 rounded-lg text-sm font-semibold transition-all active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed select-none ${
                      row.accent
                        ? 'bg-amber-50/95 dark:bg-amber-950/45 border border-amber-300/90 dark:border-amber-700/70 text-amber-950 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/55 shadow-[0_1px_0_rgba(146,96,30,0.16)]'
                        : 'bg-white dark:bg-stone-900 border border-stone-300/90 dark:border-stone-700 text-stone-900 dark:text-stone-100 hover:bg-stone-50 dark:hover:bg-stone-800 shadow-[0_1px_0_rgba(0,0,0,0.08)]'
                    }`}
                  >
                    {ch}
                  </button>
                ))}
              </div>
            ))}
          </div>

          {/* Independent Keyboard Action Bar: Case toggle, Backspace, Clear, No-letter, Next bead */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-stone-200/90 dark:border-stone-800">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={disabled}
                onClick={() => setUpperCase((v) => !v)}
                className="min-h-[40px] sm:min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40"
              >
                {upperCase
                  ? `${pack.editor.keyboardCaseUpper} (Α/Ą)`
                  : `${pack.editor.keyboardCaseLower} (α/ą)`}
              </button>

              <button
                type="button"
                disabled={disabled}
                onClick={onBackspace}
                aria-label={pack.editor.keyboardBackspace}
                className="inline-flex items-center gap-1 min-h-[40px] sm:min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40"
              >
                <Delete className="w-3.5 h-3.5" />
                <span>⌫</span>
              </button>

              <button
                type="button"
                disabled={disabled}
                onClick={onClear}
                className="inline-flex items-center gap-1 min-h-[40px] sm:min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {pack.editor.keyboardClear}
              </button>

              {target.mode === 'selected' && onToggleNoLetter && (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={onToggleNoLetter}
                  className={`inline-flex items-center gap-1 min-h-[40px] sm:min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 ${
                    isSelectedHidden
                      ? 'bg-stone-900 text-stone-50 border-stone-900 dark:bg-amber-500 dark:text-stone-950 dark:border-amber-500'
                      : 'border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                  }`}
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  {pack.editor.noLetterSingle}
                </button>
              )}
            </div>

            {target.mode === 'selected' && onNextBead && (
              <button
                type="button"
                onClick={onNextBead}
                className="inline-flex items-center gap-1 min-h-[40px] sm:min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {pack.editor.keyboardNextElement}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-snug">
            {pack.editor.keyboardHint}
          </p>
        </div>
      )}
    </section>
  );
};
