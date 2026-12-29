import React, { useEffect, useState } from 'react';
import {
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Download,
  EyeOff,
  FileCode2,
  FileJson,
  FileText,
  RotateCcw,
  Upload,
} from 'lucide-react';
import {
  BeadColors,
  BeadDescriptionOverride,
  BeadKind,
  BeadNode,
  CustomLabels,
  RosaryColorModel,
  RosaryColorTheme,
  RosaryLanguage,
  RosaryLayoutType,
  VisualPresetMode,
} from '../types/rosary';
import { COLOR_SWATCHES, LANGUAGE_PACKS } from '../data/rosaryData';
import {
  getReadableInk,
  isTransparentColor,
  resolveBeadFill,
  resolveBeadLabel,
} from '../utils/rosaryGeometry';
import { KeyboardTarget, MultilingualKeyboard } from './MultilingualKeyboard';
import { VisualModeSwitcher } from './VisualModeSwitcher';

interface VisualEditorPanelProps {
  variationNumber: number;
  language: RosaryLanguage;
  layout: RosaryLayoutType;
  theme: RosaryColorTheme;
  visualPresetMode: VisualPresetMode;
  onChangeVisualPresetMode: (mode: VisualPresetMode) => void;
  colorModel: RosaryColorModel;
  onChangeColorModel: (mode: RosaryColorModel) => void;
  colors: BeadColors;
  labels: CustomLabels;
  descriptions: Record<string, BeadDescriptionOverride>;
  defaultSelectedTitle: string;
  selectedNode: BeadNode | null;
  totalNodes: number;
  pdfProgress: { current: number; total: number } | null;
  onStepPrevBead: () => void;
  onStepNextBead: () => void;
  onChangeColors: (next: BeadColors) => void;
  onChangeSingleBeadColor: (beadId: string, color: string | null) => void;
  onResetColors: () => void;
  onToggleShowLetters: (show: boolean) => void;
  onChangeKindLabel: (kind: BeadKind, value: string) => void;
  onChangeSingleBeadLabel: (beadId: string, value: string) => void;
  onToggleSingleBeadHiddenLetter: (beadId: string, hidden: boolean) => void;
  onClearSingleBeadLetter: (beadId: string) => void;
  onChangeSingleBeadDescription: (
    beadId: string,
    patch: BeadDescriptionOverride
  ) => void;
  onClearSingleBeadDescription: (beadId: string) => void;
  onResetAllLabels: () => void;
  onResetCurrentVariation: () => void;
  hasProposedForCurrentVariant: boolean;
  onRestoreProposedCurrentVariant: () => void;
  onResetAllVariations: () => void;
  onExportPresetJson: (scope: 'single' | 'all') => void;
  onImportPresetJsonFile: (file: File) => void;
  onExportPdf: () => void;
  onExportSvg: () => void;
  onDownloadStandaloneHtml: () => void;
}

const BEAD_KINDS: BeadKind[] = [
  'cross',
  'large-intro',
  'small-intro',
  'large-mystery',
  'small-decade',
];

const CHECKER_STYLE: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(45deg, rgba(120,113,108,0.28) 25%, transparent 25%), linear-gradient(-45deg, rgba(120,113,108,0.28) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(120,113,108,0.28) 75%), linear-gradient(-45deg, transparent 75%, rgba(120,113,108,0.28) 75%)',
  backgroundSize: '8px 8px',
  backgroundPosition: '0 0, 0 4px, 4px -4px, -4px 0',
};

function normalizeHexColor(raw: string): string | null {
  const cleaned = raw.trim().replace(/^#/, '');
  if (/^[0-9A-Fa-f]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  if (/^[0-9A-Fa-f]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((c) => c + c)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  return null;
}

interface HexColorInputProps {
  id: string;
  ariaLabel: string;
  value: string;
  placeholder: string;
  onCommitHex: (hex: string) => void;
}

const HexColorInput: React.FC<HexColorInputProps> = ({
  id,
  ariaLabel,
  value,
  placeholder,
  onCommitHex,
}) => {
  const isTransp = isTransparentColor(value);
  const formattedProp = isTransp ? '' : value.toUpperCase();
  const [draft, setDraft] = useState<string>(formattedProp);
  const [focused, setFocused] = useState<boolean>(false);

  useEffect(() => {
    if (!focused) {
      setDraft(formattedProp);
    }
  }, [formattedProp, focused]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^#0-9A-Fa-f]/g, '');
    const hexChars = raw.replace(/#/g, '').slice(0, 6).toUpperCase();
    const nextDraft = raw.length === 0 ? '' : `#${hexChars}`;
    setDraft(nextDraft);

    if (/^#[0-9A-F]{6}$/.test(nextDraft)) {
      onCommitHex(nextDraft);
    }
  };

  const commitOrReset = () => {
    const normalized = normalizeHexColor(draft);
    if (normalized) {
      setDraft(normalized);
      onCommitHex(normalized);
    } else {
      setDraft(formattedProp);
    }
  };

  return (
    <input
      id={id}
      type="text"
      inputMode="text"
      autoComplete="off"
      spellCheck={false}
      maxLength={7}
      aria-label={ariaLabel}
      placeholder={placeholder}
      value={draft}
      onFocus={() => setFocused(true)}
      onBlur={() => {
        setFocused(false);
        commitOrReset();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          commitOrReset();
          (e.currentTarget as HTMLInputElement).blur();
        }
      }}
      onChange={handleChange}
      className="w-[86px] min-h-[36px] px-2 py-1 rounded-lg font-mono text-xs font-semibold uppercase tracking-wide tabular-nums bg-white dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-amber-700 dark:focus:ring-amber-400"
    />
  );
};

export const VisualEditorPanel: React.FC<VisualEditorPanelProps> = ({
  variationNumber,
  language,
  layout,
  theme,
  visualPresetMode,
  onChangeVisualPresetMode,
  colorModel,
  onChangeColorModel,
  colors,
  labels,
  descriptions,
  defaultSelectedTitle,
  selectedNode,
  totalNodes,
  pdfProgress,
  onStepPrevBead,
  onStepNextBead,
  onChangeColors,
  onChangeSingleBeadColor,
  onResetColors,
  onToggleShowLetters,
  onChangeKindLabel,
  onChangeSingleBeadLabel,
  onToggleSingleBeadHiddenLetter,
  onClearSingleBeadLetter,
  onChangeSingleBeadDescription,
  onClearSingleBeadDescription,
  onResetAllLabels,
  onResetCurrentVariation,
  hasProposedForCurrentVariant,
  onRestoreProposedCurrentVariant,
  onResetAllVariations,
  onExportPresetJson,
  onImportPresetJsonFile,
  onExportPdf,
  onExportSvg,
  onDownloadStandaloneHtml,
}) => {
  const pack = LANGUAGE_PACKS[language];
  const isDark = theme === 'nocturnal';
  const showLettersGlobal = labels.showLetters !== false;
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  const visibleBeadKinds: BeadKind[] =
    layout === 'cross-ten' ? ['cross', 'small-decade'] : BEAD_KINDS;

  const colorFields: Array<{ key: 'cross' | 'large' | 'small' | 'cord'; label: string }> =
    layout === 'cross-ten'
      ? [
          { key: 'cross', label: pack.editor.crossColor },
          { key: 'small', label: pack.editor.smallBeadColor },
          { key: 'cord', label: pack.editor.cordColor },
        ]
      : [
          { key: 'cross', label: pack.editor.crossColor },
          { key: 'large', label: pack.editor.largeBeadColor },
          { key: 'small', label: pack.editor.smallBeadColor },
          { key: 'cord', label: pack.editor.cordColor },
        ];

  const selectedFill = selectedNode ? resolveBeadFill(selectedNode, colors) : colors.cross;
  const selectedIsTransparent = isTransparentColor(selectedFill);
  const selectedHasColorOverride = Boolean(
    selectedNode && colors.byBeadId?.[selectedNode.id]
  );
  const selectedPickerHex = selectedIsTransparent ? '#C6923A' : selectedFill;

  const selectedIsLetterHidden = Boolean(
    selectedNode && labels.hiddenBeadIds?.[selectedNode.id]
  );
  const selectedHasCustomLetter = Boolean(
    selectedNode && Object.prototype.hasOwnProperty.call(labels.byBeadId, selectedNode.id)
  );
  const selectedCustomLetterValue = selectedNode
    ? labels.byBeadId[selectedNode.id] ?? ''
    : '';
  const selectedResolvedLabel = selectedNode
    ? resolveBeadLabel(selectedNode, labels)
    : '';

  const [kbdTarget, setKbdTarget] = useState<KeyboardTarget>({ mode: 'selected' });

  const currentKbdValue =
    kbdTarget.mode === 'selected'
      ? selectedIsLetterHidden
        ? ''
        : selectedCustomLetterValue
      : labels.byKind[kbdTarget.kind] ?? '';

  const applyKbdValue = (nextVal: string) => {
    if (kbdTarget.mode === 'selected') {
      if (!selectedNode) return;
      onChangeSingleBeadLabel(selectedNode.id, nextVal);
    } else {
      onChangeKindLabel(kbdTarget.kind, nextVal);
    }
  };

  const handleKbdInsert = (key: string) => {
    const keyChars = Array.from(key);
    if (keyChars.length >= 2) {
      applyKbdValue(keyChars.slice(0, 2).join(''));
      return;
    }
    const existing = Array.from(currentKbdValue);
    if (existing.length === 1) {
      applyKbdValue(existing[0] + key);
    } else {
      applyKbdValue(key);
    }
  };

  const handleKbdBackspace = () => {
    const existing = Array.from(currentKbdValue);
    const next = existing.slice(0, -1).join('');
    if (kbdTarget.mode === 'selected' && selectedNode && next.length === 0) {
      onClearSingleBeadLetter(selectedNode.id);
    } else {
      applyKbdValue(next);
    }
  };

  const handleKbdClear = () => {
    if (kbdTarget.mode === 'selected' && selectedNode) {
      onClearSingleBeadLetter(selectedNode.id);
    } else if (kbdTarget.mode === 'kind') {
      onChangeKindLabel(kbdTarget.kind, '');
    }
  };

  const selectedElementSummary = selectedNode
    ? `#${selectedNode.index + 1} · ${pack.beadKinds[selectedNode.kind]}`
    : pack.beadKinds.cross;

  const selectedDesc: BeadDescriptionOverride = selectedNode
    ? descriptions[selectedNode.id] ?? {}
    : {};
  const selectedHasCustomDesc = Boolean(
    (selectedDesc.title && selectedDesc.title.trim().length > 0) ||
      (selectedDesc.text && selectedDesc.text.trim().length > 0)
  );

  return (
    <div className="space-y-7">
      {/* Independent Per-Variation Scope Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200 dark:border-stone-800 text-xs">
        <div className="text-stone-600 dark:text-stone-400">
          <span className="font-semibold text-stone-900 dark:text-stone-100">
            {pack.editor.variantScopeLabel}{' '}
            <span className="font-mono tabular-nums">
              #{String(variationNumber).padStart(2, '0')} / 24
            </span>
          </span>
          <span aria-hidden="true" className="mx-1.5">
            ·
          </span>
          <span>
            {pack.layouts[layout].short} · {pack.langName} ·{' '}
            {pack.themes[theme].short}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <VisualModeSwitcher
            language={language}
            mode={visualPresetMode}
            onChangeMode={onChangeVisualPresetMode}
            colorModel={colorModel}
            onChangeColorModel={onChangeColorModel}
          />
          <button
            type="button"
            onClick={onResetCurrentVariation}
            className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-lg border border-stone-300 dark:border-stone-700 font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {pack.presets.restoreVariantDefault}
          </button>
          <button
            type="button"
            onClick={onRestoreProposedCurrentVariant}
            title={
              hasProposedForCurrentVariant
                ? pack.presets.restoreVariantProposed
                : pack.presets.openProposedHint
            }
            className={`inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-lg border font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              hasProposedForCurrentVariant
                ? 'border-amber-700/50 dark:border-amber-400/50 text-amber-900 dark:text-amber-300 bg-amber-50/70 dark:bg-amber-950/30 hover:bg-amber-100/70 dark:hover:bg-amber-950/50'
                : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
          >
            <BookmarkCheck className="w-3.5 h-3.5" />
            {pack.presets.restoreVariantProposed}
          </button>
        </div>
      </div>

      {/* Section 1: Selected Individual Element (Cross or Any Single Bead) */}
      <section className="space-y-4 p-4 sm:p-5 rounded-xl bg-stone-50/90 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100">
            {pack.editor.selectedBeadHeading}
          </h3>
          {selectedNode && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onStepPrevBead}
                aria-label={pack.controls.prevBead}
                className="w-9 h-9 rounded-lg border border-stone-300 dark:border-stone-700 flex items-center justify-center text-stone-700 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-stone-800 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-mono text-xs text-stone-500 dark:text-stone-400 px-1.5 tabular-nums">
                {selectedNode.index + 1}/{totalNodes}
              </span>
              <button
                type="button"
                onClick={onStepNextBead}
                aria-label={pack.controls.nextBead}
                className="w-9 h-9 rounded-lg border border-stone-300 dark:border-stone-700 flex items-center justify-center text-stone-700 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-stone-800 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {selectedNode ? (
          <div className="space-y-4">
            {/* Element preview strip */}
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-200 dark:border-stone-800">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-10 h-10 rounded-full shrink-0 inline-flex items-center justify-center font-mono text-sm font-bold border ${
                    selectedIsTransparent
                      ? 'border-stone-500 dark:border-stone-400 border-dashed'
                      : 'border-black/15'
                  }`}
                  style={
                    selectedIsTransparent
                      ? {
                          ...CHECKER_STYLE,
                          color: getReadableInk('transparent', isDark),
                          fontFamily: "'Plus Jakarta Sans', 'Noto Sans', sans-serif",
                        }
                      : {
                          backgroundColor: selectedFill,
                          color: getReadableInk(selectedFill, isDark),
                          fontFamily: "'Plus Jakarta Sans', 'Noto Sans', sans-serif",
                        }
                  }
                >
                  {selectedResolvedLabel}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-stone-900 dark:text-stone-100 truncate">
                    {pack.beadKinds[selectedNode.kind]} · #{selectedNode.index + 1}
                  </p>
                  <p className="text-xs text-stone-500 dark:text-stone-400 font-mono truncate">
                    {selectedIsTransparent
                      ? pack.editor.transparentLabel
                      : selectedFill.toUpperCase()}
                    {' · '}
                    {selectedResolvedLabel || pack.editor.noLetterSingle}
                  </p>
                </div>
              </div>

              {selectedHasColorOverride && (
                <button
                  type="button"
                  onClick={() => onChangeSingleBeadColor(selectedNode.id, null)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {pack.editor.useGroupColor}
                </button>
              )}
            </div>

            {/* Individual element color picker + Hex # input + swatches + transparent */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="selected-bead-hex"
                  className="text-xs font-semibold text-stone-700 dark:text-stone-300"
                >
                  {pack.editor.selectedBeadColorLabel}
                </label>
                <div className="flex items-center gap-1.5">
                  <HexColorInput
                    id="selected-bead-hex"
                    ariaLabel={`${pack.editor.selectedBeadColorLabel} (Hex #)`}
                    value={selectedFill}
                    placeholder="#C6923A"
                    onCommitHex={(hex) =>
                      onChangeSingleBeadColor(selectedNode.id, hex)
                    }
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChangeSingleBeadColor(selectedNode.id, 'transparent')
                    }
                    className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedIsTransparent
                        ? 'border-amber-700 dark:border-amber-400 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300'
                        : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                    }`}
                  >
                    {pack.editor.transparentLabel}
                  </button>
                  <input
                    id="selected-bead-color"
                    type="color"
                    aria-label={pack.editor.selectedBeadColorLabel}
                    value={selectedPickerHex}
                    onChange={(e) =>
                      onChangeSingleBeadColor(selectedNode.id, e.target.value)
                    }
                    className="w-9 h-9 rounded-lg border border-stone-300 dark:border-stone-700 cursor-pointer bg-transparent p-0.5 shrink-0"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Transparent checkerboard swatch */}
                <button
                  type="button"
                  title={pack.editor.transparentLabel}
                  aria-label={pack.editor.transparentLabel}
                  onClick={() =>
                    onChangeSingleBeadColor(selectedNode.id, 'transparent')
                  }
                  className={`w-8 h-8 sm:w-6 sm:h-6 rounded-full transition-transform cursor-pointer border ${
                    selectedIsTransparent
                      ? 'ring-2 ring-offset-2 ring-amber-700 dark:ring-amber-400 dark:ring-offset-stone-950 scale-110 border-stone-500'
                      : 'border-stone-400 dark:border-stone-600 hover:scale-105'
                  }`}
                  style={CHECKER_STYLE}
                />
                {COLOR_SWATCHES.map((swatch) => {
                  const active =
                    !selectedIsTransparent &&
                    selectedFill.toLowerCase() === swatch.hex.toLowerCase();
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      title={swatch.name}
                      aria-label={`${pack.editor.selectedBeadColorLabel}: ${swatch.name}`}
                      onClick={() =>
                        onChangeSingleBeadColor(selectedNode.id, swatch.hex)
                      }
                      className={`w-8 h-8 sm:w-6 sm:h-6 rounded-full transition-transform cursor-pointer ${
                        active
                          ? 'ring-2 ring-offset-2 ring-amber-700 dark:ring-amber-400 dark:ring-offset-stone-950 scale-110'
                          : 'border border-stone-300 dark:border-stone-700 hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Individual element letter designation OR no letter */}
            <div className="pt-2 border-t border-stone-200/80 dark:border-stone-800 space-y-2">
              <label
                htmlFor="selected-bead-letter"
                className="block text-xs font-semibold text-stone-700 dark:text-stone-300"
              >
                {pack.editor.selectedBeadLetterLabel}
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  id="selected-bead-letter"
                  type="text"
                  maxLength={2}
                  disabled={!showLettersGlobal}
                  value={selectedIsLetterHidden ? '' : selectedCustomLetterValue}
                  placeholder={
                    selectedIsLetterHidden
                      ? '—'
                      : labels.byKind[selectedNode.kind] || '—'
                  }
                  onFocus={() => setKbdTarget({ mode: 'selected' })}
                  onChange={(e) =>
                    onChangeSingleBeadLabel(selectedNode.id, e.target.value)
                  }
                  style={{ fontFamily: "'Plus Jakarta Sans', 'Noto Sans', sans-serif" }}
                  className="w-20 min-h-[44px] text-center text-base font-semibold rounded-lg bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 disabled:opacity-45 focus:outline-none focus:ring-2 focus:ring-amber-700 dark:focus:ring-amber-400"
                />
                <button
                  type="button"
                  disabled={!showLettersGlobal}
                  onClick={() =>
                    onToggleSingleBeadHiddenLetter(
                      selectedNode.id,
                      !selectedIsLetterHidden
                    )
                  }
                  className={`inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 ${
                    selectedIsLetterHidden
                      ? 'bg-stone-900 text-stone-50 border-stone-900 dark:bg-amber-500 dark:text-stone-950 dark:border-amber-500'
                      : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                  }`}
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  {pack.editor.noLetterSingle}
                </button>
                {(selectedHasCustomLetter || selectedIsLetterHidden) && (
                  <button
                    type="button"
                    onClick={() => onClearSingleBeadLetter(selectedNode.id)}
                    className="min-h-[44px] px-3 py-2 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {pack.editor.clearSingleLabel}
                  </button>
                )}
              </div>
            </div>

            {/* Individual element custom title & description */}
            <div className="pt-3 border-t border-stone-200/80 dark:border-stone-800 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="selected-bead-title"
                  className="text-xs font-semibold text-stone-700 dark:text-stone-300"
                >
                  {pack.editor.selectedBeadTitleLabel}
                </label>
                {selectedHasCustomDesc && (
                  <button
                    type="button"
                    onClick={() => onClearSingleBeadDescription(selectedNode.id)}
                    className="text-xs font-medium text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {pack.editor.clearSingleDesc}
                  </button>
                )}
              </div>
              <input
                id="selected-bead-title"
                type="text"
                value={selectedDesc.title ?? ''}
                placeholder={defaultSelectedTitle || pack.editor.selectedBeadTitlePlaceholder}
                onChange={(e) =>
                  onChangeSingleBeadDescription(selectedNode.id, {
                    ...selectedDesc,
                    title: e.target.value,
                  })
                }
                className="w-full min-h-[40px] px-3 py-2 rounded-lg text-sm bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-amber-700 dark:focus:ring-amber-400"
              />
              <div className="space-y-1">
                <label
                  htmlFor="selected-bead-desc"
                  className="block text-xs font-semibold text-stone-700 dark:text-stone-300"
                >
                  {pack.editor.selectedBeadDescLabel}
                </label>
                <textarea
                  id="selected-bead-desc"
                  rows={3}
                  value={selectedDesc.text ?? ''}
                  placeholder={pack.editor.selectedBeadDescPlaceholder}
                  onChange={(e) =>
                    onChangeSingleBeadDescription(selectedNode.id, {
                      ...selectedDesc,
                      text: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg text-sm leading-relaxed bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-amber-700 dark:focus:ring-amber-400 resize-y"
                />
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-stone-600 dark:text-stone-400">
            {pack.editor.selectedBeadEmpty}
          </p>
        )}
      </section>

      {/* Independent On-Screen Character Keyboard: Polish, Greek, English, Latin */}
      <MultilingualKeyboard
        uiLanguage={language}
        disabled={!showLettersGlobal}
        target={kbdTarget}
        onChangeTarget={setKbdTarget}
        selectedElementLabel={selectedElementSummary}
        currentValue={currentKbdValue}
        isSelectedHidden={selectedIsLetterHidden}
        onInsertKey={handleKbdInsert}
        onBackspace={handleKbdBackspace}
        onClear={handleKbdClear}
        onToggleNoLetter={
          selectedNode
            ? () =>
                onToggleSingleBeadHiddenLetter(
                  selectedNode.id,
                  !selectedIsLetterHidden
                )
            : undefined
        }
        onNextBead={onStepNextBead}
      />

      {/* Section 2: Group Bead & Cross Colors (including Transparent) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-3">
          <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100">
            {pack.editor.colorsHeading}
          </h3>
          <button
            type="button"
            onClick={onResetColors}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {pack.editor.resetColors}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {colorFields.map(({ key, label }) => {
            const val = colors[key];
            const isTransp = isTransparentColor(val);
            const pickerHex = isTransp ? '#C6923A' : val;
            return (
              <div
                key={key}
                className="p-4 rounded-xl bg-white/80 dark:bg-stone-900/70 border border-stone-200/90 dark:border-stone-800 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`color-hex-${key}`}
                    className="text-sm font-medium text-stone-800 dark:text-stone-200 truncate"
                  >
                    {label}
                  </label>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <HexColorInput
                      id={`color-hex-${key}`}
                      ariaLabel={`${label} (Hex #)`}
                      value={val}
                      placeholder="#RRGGBB"
                      onCommitHex={(hex) =>
                        onChangeColors({
                          ...colors,
                          [key]: hex,
                        })
                      }
                    />
                    <input
                      id={`color-${key}`}
                      type="color"
                      aria-label={label}
                      value={pickerHex}
                      onChange={(e) =>
                        onChangeColors({
                          ...colors,
                          [key]: e.target.value,
                        })
                      }
                      className="w-9 h-9 rounded-lg border border-stone-300 dark:border-stone-700 cursor-pointer bg-transparent p-0.5 shrink-0"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Transparent option for every element group */}
                  <button
                    type="button"
                    title={pack.editor.transparentLabel}
                    aria-label={`${label}: ${pack.editor.transparentLabel}`}
                    onClick={() =>
                      onChangeColors({
                        ...colors,
                        [key]: 'transparent',
                      })
                    }
                    className={`w-8 h-8 sm:w-6 sm:h-6 rounded-full transition-transform cursor-pointer border ${
                      isTransp
                        ? 'ring-2 ring-offset-2 ring-amber-700 dark:ring-amber-400 dark:ring-offset-stone-900 scale-110 border-stone-500'
                        : 'border-stone-400 dark:border-stone-600 hover:scale-105'
                    }`}
                    style={CHECKER_STYLE}
                  />
                  {COLOR_SWATCHES.map((swatch) => {
                    const active =
                      !isTransp && val.toLowerCase() === swatch.hex.toLowerCase();
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        title={swatch.name}
                        aria-label={`${label}: ${swatch.name}`}
                        onClick={() =>
                          onChangeColors({
                            ...colors,
                            [key]: swatch.hex,
                          })
                        }
                        className={`w-8 h-8 sm:w-6 sm:h-6 rounded-full transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 ${
                          active
                            ? 'ring-2 ring-offset-2 ring-amber-700 dark:ring-amber-400 dark:ring-offset-stone-900 scale-110'
                            : 'border border-stone-300 dark:border-stone-700 hover:scale-105'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: Default Letter Labels by Bead Kind + Global Letters On/Off */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 dark:border-stone-800 pb-3">
          <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100">
            {pack.editor.labelsByKindHeading}
          </h3>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-stone-200/70 dark:bg-stone-800/90">
              <button
                type="button"
                onClick={() => onToggleShowLetters(true)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showLettersGlobal
                    ? 'bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 shadow-xs'
                    : 'text-stone-600 dark:text-stone-400'
                }`}
              >
                {pack.editor.showLettersAll}
              </button>
              <button
                type="button"
                onClick={() => onToggleShowLetters(false)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  !showLettersGlobal
                    ? 'bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 shadow-xs'
                    : 'text-stone-600 dark:text-stone-400'
                }`}
              >
                {pack.editor.noLettersAll}
              </button>
            </div>
            <button
              type="button"
              onClick={onResetAllLabels}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {pack.editor.resetAllLabels}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {visibleBeadKinds.map((kind) => (
            <div
              key={kind}
              className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-white/80 dark:bg-stone-900/70 border border-stone-200/90 dark:border-stone-800"
            >
              <label
                htmlFor={`kind-label-${kind}`}
                className="text-xs font-medium text-stone-700 dark:text-stone-300 truncate"
              >
                {pack.beadKinds[kind]}
              </label>
              <input
                id={`kind-label-${kind}`}
                type="text"
                maxLength={2}
                disabled={!showLettersGlobal}
                placeholder="—"
                value={labels.byKind[kind]}
                onFocus={() => setKbdTarget({ mode: 'kind', kind })}
                onChange={(e) => onChangeKindLabel(kind, e.target.value)}
                style={{ fontFamily: "'Plus Jakarta Sans', 'Noto Sans', sans-serif" }}
                className="w-14 min-h-[44px] text-center text-base font-semibold rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 disabled:opacity-45 focus:outline-none focus:ring-2 focus:ring-amber-700 dark:focus:ring-amber-400"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: Export / Import JSON Settings & Restore All 24 Versions */}
      <section className="space-y-3 pt-4 border-t border-stone-200 dark:border-stone-800">
        <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
          {pack.presets.heading}
        </h3>
        <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
          {pack.presets.description}
        </p>

        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => onExportPresetJson('all')}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileJson className="w-4 h-4" />
            {pack.presets.exportAllJson}
          </button>
          <button
            type="button"
            onClick={() => onExportPresetJson('single')}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-medium border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {pack.presets.exportCurrentJson}
          </button>
          <label className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-medium border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer">
            <Upload className="w-4 h-4" />
            {pack.presets.importJson}
            <input
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (f) onImportPresetJsonFile(f);
              }}
            />
          </label>
        </div>

        {/* Inline Two-Step Reset All 24 Versions to Defaults */}
        <div className="pt-2">
          {!confirmResetAll ? (
            <button
              type="button"
              onClick={() => setConfirmResetAll(true)}
              className="inline-flex items-center gap-1.5 min-h-[40px] text-xs font-medium text-rose-700 dark:text-rose-400 hover:underline transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {pack.presets.resetAllDefaults}
            </button>
          ) : (
            <div className="p-3.5 rounded-xl bg-rose-50/90 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-900 space-y-2.5">
              <p className="text-xs font-medium text-rose-900 dark:text-rose-200 leading-relaxed">
                {pack.presets.resetAllConfirmTitle}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetAllVariations();
                    setConfirmResetAll(false);
                  }}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-700 text-white hover:bg-rose-800 dark:bg-rose-600 dark:hover:bg-rose-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {pack.presets.resetAllConfirmYes}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetAll(false)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-white dark:hover:bg-stone-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {pack.presets.resetAllConfirmCancel}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Section 5: Export PDF, SVG & Self-Contained Offline HTML */}
      <section className="space-y-3 pt-4 border-t border-stone-200 dark:border-stone-800">
        <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
          {pack.editor.exportHeading}
        </h3>
        <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
          {pack.editor.exportDescription}
        </p>
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
          <button
            type="button"
            disabled={pdfProgress !== null}
            onClick={onExportPdf}
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            {pdfProgress
              ? `${pack.toolbar.generatingPdf} (${pdfProgress.current}/${pdfProgress.total})…`
              : pack.toolbar.downloadPdf}
          </button>
          <button
            type="button"
            onClick={onDownloadStandaloneHtml}
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-medium border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileCode2 className="w-4 h-4" />
            {pack.toolbar.downloadHtml}
          </button>
          <button
            type="button"
            onClick={onExportSvg}
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-medium border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {pack.toolbar.downloadSvg}
          </button>
        </div>
      </section>
    </div>
  );
};
