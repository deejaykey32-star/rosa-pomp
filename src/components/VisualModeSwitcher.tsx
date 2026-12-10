import React from 'react';
import { RosaryLanguage, VisualPresetMode } from '../types/rosary';

interface VisualModeSwitcherProps {
  language: RosaryLanguage;
  mode: VisualPresetMode;
  onChangeMode: (next: VisualPresetMode) => void;
}

export const VisualModeSwitcher: React.FC<VisualModeSwitcherProps> = ({
  language,
  mode,
  onChangeMode,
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

  return (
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
  );
};
