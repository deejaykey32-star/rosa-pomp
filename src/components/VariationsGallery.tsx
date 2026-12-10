import React, { useState } from 'react';
import {
  BookmarkCheck,
  Check,
  FileCode2,
  FileJson,
  FileText,
  Palette,
  RotateCcw,
  Upload,
} from 'lucide-react';
import {
  PrayerMode,
  RosaryColorTheme,
  RosaryLanguage,
  RosaryLayoutType,
  RosaryPresetFile,
  RosaryVariation,
  VariationConfig,
} from '../types/rosary';
import {
  ALL_24_VARIATIONS,
  createDefaultVariationConfig,
  LANGUAGE_PACKS,
  LAYOUT_ORDER,
} from '../data/rosaryData';
import { RosaryDiagram } from './RosaryDiagram';
import { VariantLegend } from './VariantLegend';

interface VariationsGalleryProps {
  activeLayout: RosaryLayoutType;
  activeLanguage: RosaryLanguage;
  activeTheme: RosaryColorTheme;
  prayerMode: PrayerMode;
  variationsConfig: Record<string, VariationConfig>;
  activeProposal: RosaryPresetFile | null;
  pdfProgress: { current: number; total: number } | null;
  exportingSinglePdfId: string | null;
  onSelectVariation: (variation: RosaryVariation, openInEditor?: boolean) => void;
  onExportPdf: (usePerVariantEdits: boolean) => void;
  onExportSinglePdf: (variation: RosaryVariation, usePerVariantEdits: boolean) => void;
  onDownloadAllHtml: () => void;
  onDownloadSingleHtml: (variation: RosaryVariation, usePerVariantEdits: boolean) => void;
  onExportAllJson: () => void;
  onImportJsonFile: (file: File) => void;
  onResetSingleVariation: (variationId: string) => void;
  onRestoreProposedForVariation: (variationId: string) => void;
  onRestoreProposedAll: () => void;
  onResetAllVariations: () => void;
}

function countVariantCustomizations(
  variation: RosaryVariation,
  cfg?: VariationConfig
): number {
  if (!cfg) return 0;
  const def = createDefaultVariationConfig(variation.language, variation.theme);
  let count = 0;
  if (
    cfg.colors.cross !== def.colors.cross ||
    cfg.colors.large !== def.colors.large ||
    cfg.colors.small !== def.colors.small ||
    cfg.colors.cord !== def.colors.cord
  ) {
    count += 1;
  }
  count += Object.keys(cfg.colors.byBeadId ?? {}).length;
  count += Object.keys(cfg.labels.byBeadId ?? {}).length;
  count += Object.keys(cfg.labels.hiddenBeadIds ?? {}).length;
  if (cfg.labels.showLetters === false) count += 1;
  for (const k of Object.keys(def.labels.byKind) as Array<keyof typeof def.labels.byKind>) {
    if ((cfg.labels.byKind[k] ?? '') !== def.labels.byKind[k]) count += 1;
  }
  count += Object.values(cfg.descriptions ?? {}).filter(
    (d) => (d.title && d.title.trim()) || (d.text && d.text.trim())
  ).length;
  return count;
}

export const VariationsGallery: React.FC<VariationsGalleryProps> = ({
  activeLayout,
  activeLanguage,
  activeTheme,
  prayerMode,
  variationsConfig,
  activeProposal,
  pdfProgress,
  exportingSinglePdfId,
  onSelectVariation,
  onExportPdf,
  onExportSinglePdf,
  onDownloadAllHtml,
  onDownloadSingleHtml,
  onExportAllJson,
  onImportJsonFile,
  onResetSingleVariation,
  onRestoreProposedForVariation,
  onRestoreProposedAll,
  onResetAllVariations,
}) => {
  const pack = LANGUAGE_PACKS[activeLanguage];
  const [layoutFilter, setLayoutFilter] = useState<'all' | RosaryLayoutType>('all');
  const [showCustomEdits, setShowCustomEdits] = useState<boolean>(true);
  const [confirmResetAll, setConfirmResetAll] = useState<boolean>(false);

  const visibleVariations =
    layoutFilter === 'all'
      ? ALL_24_VARIATIONS
      : ALL_24_VARIATIONS.filter((v) => v.layout === layoutFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-5">
        <div className="space-y-1.5 max-w-2xl">
          <h2 className="font-serif text-3xl font-semibold text-stone-900 dark:text-stone-100">
            {pack.gallery.title}
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
            {pack.gallery.subtitle}
          </p>
        </div>

        {/* Filter, per-variant preview toggle & 24-variant PDF generator */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-stone-200/70 dark:bg-stone-800/80">
            <button
              type="button"
              onClick={() => setShowCustomEdits(true)}
              className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showCustomEdits
                  ? 'bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              {pack.gallery.useCustomColorsToggle}
            </button>
            <button
              type="button"
              onClick={() => setShowCustomEdits(false)}
              className={`min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !showCustomEdits
                  ? 'bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              {pack.gallery.useThemeDefaultsToggle}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowCustomEdits(true);
              onRestoreProposedAll();
            }}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold border border-amber-700/60 dark:border-amber-400/60 bg-amber-50/90 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-950/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookmarkCheck className="w-4 h-4" />
            {activeLanguage === 'pl'
              ? 'Propozycje'
              : activeLanguage === 'la'
              ? 'Proposita'
              : 'Proposed'}
          </button>

          <button
            type="button"
            disabled={pdfProgress !== null}
            onClick={() => onExportPdf(showCustomEdits)}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            {pdfProgress
              ? `${pack.toolbar.generatingPdf} (${pdfProgress.current}/${pdfProgress.total})…`
              : pack.toolbar.downloadPdf}
          </button>

          <button
            type="button"
            onClick={onDownloadAllHtml}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileCode2 className="w-4 h-4 text-amber-800 dark:text-amber-400" />
            {pack.toolbar.downloadHtml}
          </button>
        </div>
      </div>

      {/* Layout filter bar + JSON Export/Import & Restore All 24 Defaults */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLayoutFilter('all')}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              layoutFilter === 'all'
                ? 'bg-stone-900 text-stone-50 border-stone-900 dark:bg-amber-500 dark:text-stone-950 dark:border-amber-500'
                : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600'
            }`}
          >
            {pack.gallery.filterAllLayouts}
          </button>
          {LAYOUT_ORDER.map((lay) => (
            <button
              key={lay}
              type="button"
              onClick={() => setLayoutFilter(lay)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                layoutFilter === lay
                  ? 'bg-stone-900 text-stone-50 border-stone-900 dark:bg-amber-500 dark:text-stone-950 dark:border-amber-500'
                  : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600'
              }`}
            >
              {pack.layouts[lay].short} (6)
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExportAllJson}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileJson className="w-3.5 h-3.5" />
            {pack.presets.exportAllJson}
          </button>
          <label className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            {pack.presets.importJson}
            <input
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (f) onImportJsonFile(f);
              }}
            />
          </label>
          <button
            type="button"
            onClick={() => setConfirmResetAll((v) => !v)}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium border border-rose-300 dark:border-rose-900 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {pack.presets.resetAllDefaults}
          </button>
        </div>
      </div>

      {/* Inline Reset-All Confirmation Strip */}
      {confirmResetAll && (
        <div className="p-4 rounded-xl bg-rose-50/90 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs sm:text-sm font-medium text-rose-900 dark:text-rose-200">
            {pack.presets.resetAllConfirmTitle}
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onResetAllVariations();
                setConfirmResetAll(false);
              }}
              className="min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold bg-rose-700 text-white hover:bg-rose-800 dark:bg-rose-600 dark:hover:bg-rose-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {pack.presets.resetAllConfirmYes}
            </button>
            <button
              type="button"
              onClick={() => setConfirmResetAll(false)}
              className="min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-medium border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-white dark:hover:bg-stone-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {pack.presets.resetAllConfirmCancel}
            </button>
          </div>
        </div>
      )}

      {/* 24-Card Independent Live Preview Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleVariations.map((variation) => {
          const isCurrent =
            variation.layout === activeLayout &&
            variation.language === activeLanguage &&
            variation.theme === activeTheme;
          const vPack = LANGUAGE_PACKS[variation.language];
          const savedConfig = variationsConfig[variation.id];
          const defaultConfig = createDefaultVariationConfig(
            variation.language,
            variation.theme
          );
          const activePreviewConfig =
            showCustomEdits && savedConfig ? savedConfig : defaultConfig;
          const customEditsCount = countVariantCustomizations(variation, savedConfig);

          const canvasBg =
            variation.theme === 'nocturnal'
              ? 'bg-[#101217] border-stone-800'
              : 'bg-[#F7F4EE] border-stone-200';

          return (
            <div
              key={variation.id}
              className={`group rounded-2xl p-4 bg-white dark:bg-stone-900 border transition-all flex flex-col justify-between gap-4 ${
                isCurrent
                  ? 'border-amber-700 dark:border-amber-400 ring-1 ring-amber-700/40 dark:ring-amber-400/40'
                  : 'border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600'
              }`}
            >
              {/* Clean unboxed editorial metadata */}
              <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
                <div className="flex items-center gap-1.5 truncate">
                  <span className="font-mono font-semibold text-stone-900 dark:text-stone-100 tabular-nums">
                    {String(variation.number).padStart(2, '0')} / 24
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{vPack.langName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{pack.themes[variation.theme].short}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {customEditsCount > 0 && (
                    <span className="font-mono text-[11px] font-medium text-amber-800 dark:text-amber-400 tabular-nums">
                      {customEditsCount}
                    </span>
                  )}
                  {isCurrent && (
                    <span className="inline-flex items-center text-amber-800 dark:text-amber-400">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
              </div>

              {/* Miniature live SVG canvas (click opens diagram) */}
              <button
                type="button"
                onClick={() => onSelectVariation(variation, false)}
                className={`rounded-xl border p-4 min-h-[164px] w-full flex items-center justify-center transition-transform duration-200 group-hover:scale-[1.01] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 ${canvasBg}`}
              >
                <RosaryDiagram
                  layout={variation.layout}
                  language={variation.language}
                  theme={variation.theme}
                  colors={activePreviewConfig.colors}
                  labels={activePreviewConfig.labels}
                  descriptions={activePreviewConfig.descriptions}
                  activeIndex={-1}
                  compact
                />
              </button>

              <div className="space-y-3">
                <div className="space-y-0.5 min-w-0">
                  <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100 leading-snug truncate">
                    {vPack.layouts[variation.layout].short}
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                    {vPack.themes[variation.theme].title}
                  </p>
                </div>

                <VariantLegend
                  layout={variation.layout}
                  language={variation.language}
                  theme={variation.theme}
                  prayerMode={prayerMode}
                  colors={activePreviewConfig.colors}
                  labels={activePreviewConfig.labels}
                  compact
                />

                {/* Per-variant actions: Editor + PDF + HTML + Restore Default + Restore Proposed */}
                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-stone-200/70 dark:border-stone-800">
                  <button
                    type="button"
                    onClick={() => onSelectVariation(variation, true)}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Palette className="w-3.5 h-3.5" />
                    {pack.nav.editor}
                  </button>

                  <button
                    type="button"
                    disabled={pdfProgress !== null || exportingSinglePdfId !== null}
                    onClick={() => onExportSinglePdf(variation, showCustomEdits)}
                    title={`PDF #${String(variation.number).padStart(2, '0')}`}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    {exportingSinglePdfId === variation.id ? 'PDF…' : 'PDF'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDownloadSingleHtml(variation, showCustomEdits)}
                    title={`HTML #${String(variation.number).padStart(2, '0')}`}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileCode2 className="w-3.5 h-3.5 text-amber-800 dark:text-amber-400" />
                    HTML
                  </button>

                  <button
                    type="button"
                    disabled={customEditsCount === 0}
                    onClick={() => onResetSingleVariation(variation.id)}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {pack.presets.restoreVariantDefault}
                  </button>

                  {(() => {
                    const hasProposed = Boolean(
                      activeProposal?.variationsConfig[variation.id]
                    );
                    return (
                      <button
                        type="button"
                        onClick={() => onRestoreProposedForVariation(variation.id)}
                        title={
                          hasProposed
                            ? pack.presets.restoreVariantProposed
                            : pack.presets.openProposedHint
                        }
                        className={`inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          hasProposed
                            ? 'border-amber-700/50 dark:border-amber-400/50 bg-amber-50/70 dark:bg-amber-950/30 text-amber-900 dark:text-amber-300 hover:bg-amber-100/70 dark:hover:bg-amber-950/50'
                            : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                        }`}
                      >
                        <BookmarkCheck className="w-3.5 h-3.5" />
                        {pack.presets.restoreVariantProposed}
                      </button>
                    );
                  })()}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
