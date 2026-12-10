import React from 'react';
import {
  BeadColors,
  BeadKind,
  CustomLabels,
  PrayerMode,
  RosaryColorTheme,
  RosaryLanguage,
  RosaryLayoutType,
} from '../types/rosary';
import { LANGUAGE_PACKS } from '../data/rosaryData';
import {
  getReadableInk,
  isTransparentColor,
  sliceBeadLabel,
} from '../utils/rosaryGeometry';

interface VariantLegendProps {
  layout: RosaryLayoutType;
  language: RosaryLanguage;
  theme: RosaryColorTheme;
  prayerMode?: PrayerMode;
  colors: BeadColors;
  labels: CustomLabels;
  compact?: boolean;
  onSelectKind?: (kind: BeadKind) => void;
}

const FULL_KINDS: BeadKind[] = [
  'cross',
  'large-intro',
  'small-intro',
  'large-mystery',
  'small-decade',
];

const COMPACT_KINDS: BeadKind[] = ['cross', 'small-decade'];

function getKindColor(kind: BeadKind, colors: BeadColors): string {
  if (kind === 'cross') return colors.cross;
  if (kind === 'large-intro' || kind === 'large-mystery') return colors.large;
  return colors.small;
}

function getKindPrayerSubtitle(
  kind: BeadKind,
  language: RosaryLanguage,
  layout: RosaryLayoutType,
  prayerMode: PrayerMode
): string {
  const pack = LANGUAGE_PACKS[language];
  if (prayerMode === 'chaplet') {
    if (kind === 'cross') {
      return layout === 'cross-ten'
        ? pack.chaplet.titles.crossCompact
        : pack.chaplet.titles.cross;
    }
    if (kind === 'large-intro') return pack.chaplet.titles.ourFatherIntro;
    if (kind === 'small-intro') {
      return `${pack.prayerTitles.hailMaryDecade} / ${pack.chaplet.titles.smallIntro[1]}`;
    }
    if (kind === 'large-mystery') return pack.chaplet.titles.eternalFather;
    return pack.chaplet.titles.sorrowfulPassion;
  }

  if (kind === 'cross') return pack.prayerTitles.creed;
  if (kind === 'large-intro') return pack.prayerTitles.ourFatherIntro;
  if (kind === 'small-intro') return pack.prayerTitles.hailMaryDecade;
  if (kind === 'large-mystery') return pack.prayerTitles.mysteryOurFather;
  return pack.prayerTitles.hailMaryDecade;
}

export const VariantLegend: React.FC<VariantLegendProps> = ({
  layout,
  language,
  theme,
  prayerMode = 'rosary',
  colors,
  labels,
  compact = false,
  onSelectKind,
}) => {
  const pack = LANGUAGE_PACKS[language];
  const kinds = layout === 'cross-ten' ? COMPACT_KINDS : FULL_KINDS;
  const isDark = theme === 'nocturnal';
  const showLetters = labels.showLetters !== false;

  const renderSwatch = (kind: BeadKind, size: 'sm' | 'md') => {
    const fill = getKindColor(kind, colors);
    const transparent = isTransparentColor(fill);
    const letter = showLetters ? sliceBeadLabel(labels.byKind[kind] || '') : '';
    const ink = transparent
      ? isDark
        ? '#F2EDE4'
        : '#1C1917'
      : getReadableInk(fill);
    const transparentStroke = isDark
      ? 'rgba(242,237,228,0.68)'
      : 'rgba(28,25,23,0.62)';
    const dim = size === 'sm' ? 22 : 28;

    if (kind === 'cross') {
      return (
        <svg
          width={dim}
          height={dim}
          viewBox="-20 -22 40 46"
          className="shrink-0"
          aria-hidden="true"
        >
          <path
            d="M -4.2 -19 H 4.2 V -7.2 H 15.5 V 1.2 H 4.2 V 21 H -4.2 V 1.2 H -15.5 V -7.2 H -4.2 Z"
            fill={transparent ? 'none' : fill}
            stroke={transparent ? transparentStroke : 'rgba(0,0,0,0.22)'}
            strokeWidth={transparent ? 2 : 1.1}
          />
          {letter && (
            <text
              x="0"
              y="-3"
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="10"
              fontWeight="700"
              fill={ink}
            >
              {letter}
            </text>
          )}
        </svg>
      );
    }

    const isLarge = kind === 'large-intro' || kind === 'large-mystery';
    const r = size === 'sm' ? (isLarge ? 9.5 : 7.5) : isLarge ? 12 : 9.5;
    return (
      <svg
        width={dim}
        height={dim}
        viewBox="-14 -14 28 28"
        className="shrink-0"
        aria-hidden="true"
      >
        <circle
          cx="0"
          cy="0"
          r={r}
          fill={transparent ? 'none' : fill}
          stroke={transparent ? transparentStroke : 'rgba(0,0,0,0.22)'}
          strokeWidth={transparent ? 1.8 : 1.1}
        />
        {letter && (
          <text
            x="0"
            y="0.5"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={size === 'sm' ? (isLarge ? 8.5 : 7.5) : isLarge ? 10 : 8.5}
            fontWeight="700"
            fill={ink}
          >
            {letter}
          </text>
        )}
      </svg>
    );
  };

  if (compact) {
    return (
      <div className="rounded-lg bg-stone-50/90 dark:bg-stone-950/60 border border-stone-200/70 dark:border-stone-800/80 px-2.5 py-2 space-y-1.5">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
          {pack.controls.legendTitle}
        </div>
        <div className="flex flex-wrap gap-x-2.5 gap-y-1.5">
          {kinds.map((kind) => {
            const label =
              prayerMode === 'chaplet'
                ? pack.chaplet.beadKinds[kind]
                : pack.beadKinds[kind];
            return (
              <div
                key={kind}
                className="inline-flex items-center gap-1.5 text-[11px] text-stone-700 dark:text-stone-300 leading-tight"
              >
                {renderSwatch(kind, 'sm')}
                <span className="truncate max-w-[165px]">{label}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-stone-50/90 dark:bg-stone-950/50 border border-stone-200/80 dark:border-stone-800 p-3.5 sm:p-4 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-400">
          {pack.controls.legendTitle}
        </h3>
        <span className="text-[11px] text-stone-500 dark:text-stone-400">
          {pack.layouts[layout].short} · {pack.langShort}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {kinds.map((kind) => {
          const kindLabel =
            prayerMode === 'chaplet'
              ? pack.chaplet.beadKinds[kind]
              : pack.beadKinds[kind];
          const subtitle = getKindPrayerSubtitle(kind, language, layout, prayerMode);
          const content = (
            <>
              {renderSwatch(kind, 'md')}
              <div className="min-w-0 text-left">
                <div className="text-xs font-semibold text-stone-800 dark:text-stone-100 leading-snug truncate">
                  {kindLabel}
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400 leading-snug truncate">
                  {subtitle}
                </div>
              </div>
            </>
          );

          if (onSelectKind) {
            return (
              <button
                key={kind}
                type="button"
                onClick={() => onSelectKind(kind)}
                className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 hover:border-amber-700/50 dark:hover:border-amber-400/50 transition-colors cursor-pointer"
              >
                {content}
              </button>
            );
          }

          return (
            <div
              key={kind}
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800"
            >
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
};
