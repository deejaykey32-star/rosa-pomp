import React, { useMemo } from 'react';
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
  buildRosaryGeometry,
  getReadableInk,
  isTransparentColor,
  resolveBeadFill,
  resolveBeadLabel,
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

interface ResolvedSwatch {
  fill: string;
  letter: string;
}

const FULL_KINDS: BeadKind[] = [
  'cross',
  'large-intro',
  'small-intro',
  'large-mystery',
  'small-decade',
];

const COMPACT_KINDS: BeadKind[] = ['cross', 'small-decade'];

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
  const geometry = useMemo(() => buildRosaryGeometry(layout), [layout]);

  const swatchesByKind = useMemo(() => {
    const map: Record<BeadKind, ResolvedSwatch[]> = {
      cross: [],
      'large-intro': [],
      'small-intro': [],
      'large-mystery': [],
      'small-decade': [],
    };
    for (const kind of kinds) {
      const seen = new Set<string>();
      const list: ResolvedSwatch[] = [];
      for (const node of geometry.nodes) {
        if (node.kind !== kind) continue;
        const fill = resolveBeadFill(node, colors);
        const letter = resolveBeadLabel(node, labels);
        const key = `${fill.toLowerCase()}|${letter}`;
        if (!seen.has(key)) {
          seen.add(key);
          list.push({ fill, letter });
        }
      }
      map[kind] = list;
    }
    return map;
  }, [geometry.nodes, kinds, colors, labels]);

  const renderSwatchSvg = (
    kind: BeadKind,
    swatch: ResolvedSwatch,
    size: 'xs' | 'sm' | 'md'
  ) => {
    const { fill, letter } = swatch;
    const transparent = isTransparentColor(fill);
    const ink = transparent
      ? isDark
        ? '#F2EDE4'
        : '#1C1917'
      : getReadableInk(fill);
    const transparentStroke = isDark
      ? 'rgba(242,237,228,0.68)'
      : 'rgba(28,25,23,0.62)';
    const dim = size === 'xs' ? 16 : size === 'sm' ? 21 : 28;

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
            stroke={transparent ? transparentStroke : 'rgba(120,113,108,0.45)'}
            strokeWidth={transparent ? 2 : 1.2}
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
    const r =
      size === 'xs'
        ? isLarge
          ? 11
          : 9.5
        : size === 'sm'
        ? isLarge
          ? 10
          : 8
        : isLarge
        ? 12
        : 9.5;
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
          stroke={transparent ? transparentStroke : 'rgba(120,113,108,0.45)'}
          strokeWidth={transparent ? 1.8 : 1.1}
        />
        {letter && (
          <text
            x="0"
            y="0.5"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={
              size === 'xs'
                ? isLarge
                  ? 11
                  : 9.5
                : size === 'sm'
                ? isLarge
                  ? 9
                  : 8
                : isLarge
                ? 10.5
                : 9
            }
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
            const swatches = swatchesByKind[kind];
            const multi = swatches.length > 1;
            return (
              <div
                key={kind}
                className="inline-flex items-center gap-1.5 text-[11px] text-stone-700 dark:text-stone-300 leading-tight"
              >
                <span className="inline-flex items-center gap-0.5 shrink-0">
                  {swatches.map((sw, idx) => (
                    <React.Fragment key={`${kind}-${idx}`}>
                      {renderSwatchSvg(kind, sw, multi ? 'xs' : 'sm')}
                    </React.Fragment>
                  ))}
                </span>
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
          const swatches = swatchesByKind[kind];
          const multi = swatches.length > 1;
          const content = multi ? (
            <div className="min-w-0 w-full text-left space-y-1.5">
              <div className="flex flex-wrap items-center gap-1">
                {swatches.map((sw, idx) => (
                  <React.Fragment key={`${kind}-${idx}`}>
                    {renderSwatchSvg(kind, sw, 'sm')}
                  </React.Fragment>
                ))}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-stone-800 dark:text-stone-100 leading-snug truncate">
                  {kindLabel}
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400 leading-snug truncate">
                  {subtitle}
                </div>
              </div>
            </div>
          ) : (
            <>
              {swatches[0] && renderSwatchSvg(kind, swatches[0], 'md')}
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
