import React from 'react';
import { RosaryColorModel, RosaryLanguage, VisualPresetMode } from '../types/rosary';

interface VisualModeSwitcherProps {
  language: RosaryLanguage;
  mode: VisualPresetMode;
  onChangeMode: (next: VisualPresetMode) => void;
  colorModel?: RosaryColorModel;
  onChangeColorModel?: (next: RosaryColorModel) => void;
}

export const VisualModeSwitcher: React.FC<VisualModeSwitcherProps> = ({
  language,
  mode,
  onChangeMode,
  colorModel,
  onChangeColorModel,
}) => {
  const options: Array<{ id: VisualPresetMode; label: string }> = [
    {
      id: 'default',
      label:
        language === 'pl' ? 'Domyślna' : language === 'la' ? 'Pristina' : 'Default',
    },
    {
      id: 'proposed',
      label:
        language === 'pl'
          ? 'Propozycja'
          : language === 'la'
          ? 'Proposita'
          : 'Proposed',
    },
    {
      id: 'personal',
      label:
        language === 'pl' ? 'Osobista' : language === 'la' ? 'Propria' : 'Personal',
    },
  ];

  const colorModelTitle =
    language === 'pl'
      ? 'Model kolorów paciorków (CMYK zamienia czerwony↔magenta, zielony↔żółty, niebieski↔cyan; bez zmiany 3 paciorków wstępu)'
      : language === 'la'
      ? 'Exemplar colorum (CMYK: ruber↔magenta, viridis↔flavus, caeruleus↔cyan; III grana introitus immutata)'
      : 'Bead color model (CMYK swaps red↔magenta, green↔yellow, blue↔cyan; leaves the 3 intro beads unchanged)';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        className="inline-flex items-center gap-1 p-1 rounded-xl bg-stone-200/75 dark:bg-stone-800/90"
        role="group"
        aria-label={
          language === 'pl'
            ? 'Wersja wizualizacji'
            : language === 'la'
            ? 'Forma visualizationis'
            : 'Visualization version'
        }
      >
        {options.map((opt) => {
          const isActive = mode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeMode(opt.id)}
              className={`min-h-[34px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-white dark:bg-stone-950 text-stone-900 dark:text-amber-300 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {colorModel && onChangeColorModel && (
        <div
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-stone-200/75 dark:bg-stone-800/90"
          role="group"
          aria-label={
            language === 'pl'
              ? 'Model kolorów RGBA / CMYK'
              : language === 'la'
              ? 'Exemplar colorum RGBA / CMYK'
              : 'RGBA / CMYK color model'
          }
          title={colorModelTitle}
        >
          {(['rgba', 'cmyk'] as const).map((cm) => {
            const isActive = colorModel === cm;
            return (
              <button
                key={cm}
                type="button"
                onClick={() => onChangeColorModel(cm)}
                title={colorModelTitle}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold uppercase tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white dark:bg-stone-950 text-stone-900 dark:text-amber-300 shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                {cm.toUpperCase()}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
