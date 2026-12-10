import {
  BeadColors,
  BeadDescriptionOverride,
  BeadKind,
  RosaryColorTheme,
  RosaryLanguage,
  RosaryLayoutType,
  RosaryPresetFile,
  VariationConfig,
} from '../types/rosary';
import {
  ALL_24_VARIATIONS,
  createDefaultVariationConfig,
  getVariationId,
  LANGUAGE_ORDER,
  LAYOUT_ORDER,
  THEME_ORDER,
} from '../data/rosaryData';
import { sliceBeadLabel } from './rosaryGeometry';

const BEAD_KINDS: BeadKind[] = [
  'cross',
  'large-intro',
  'small-intro',
  'large-mystery',
  'small-decade',
];

function sanitizeColorString(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (trimmed.toLowerCase() === 'transparent') return 'transparent';
  const cleaned = trimmed.replace(/^#/, '');
  if (/^[0-9A-Fa-f]{6}$/.test(cleaned)) return `#${cleaned.toUpperCase()}`;
  if (/^[0-9A-Fa-f]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((c) => c + c)
      .join('');
    return `#${expanded.toUpperCase()}`;
  }
  return fallback;
}

export function sanitizeVariationConfig(
  raw: Partial<VariationConfig> | undefined,
  lang: RosaryLanguage,
  theme: RosaryColorTheme
): VariationConfig {
  const def = createDefaultVariationConfig(lang, theme);
  if (!raw || typeof raw !== 'object') return def;

  const rawColors = (raw.colors ?? {}) as Partial<BeadColors>;
  const safeByBeadColor: Record<string, string> = {};
  if (rawColors.byBeadId && typeof rawColors.byBeadId === 'object') {
    for (const [k, v] of Object.entries(rawColors.byBeadId)) {
      if (typeof v === 'string' && v.trim().length > 0) {
        const sanitized = sanitizeColorString(v, '');
        if (sanitized) safeByBeadColor[k] = sanitized;
      }
    }
  }

  const rawLabels = raw.labels;
  const safeByKind = { ...def.labels.byKind };
  if (rawLabels?.byKind && typeof rawLabels.byKind === 'object') {
    for (const kind of BEAD_KINDS) {
      if (typeof rawLabels.byKind[kind] === 'string') {
        safeByKind[kind] = sliceBeadLabel(rawLabels.byKind[kind]);
      }
    }
  }

  const safeByBeadLabel: Record<string, string> = {};
  if (rawLabels?.byBeadId && typeof rawLabels.byBeadId === 'object') {
    for (const [k, v] of Object.entries(rawLabels.byBeadId)) {
      if (typeof v === 'string') {
        const sliced = sliceBeadLabel(v);
        if (sliced) safeByBeadLabel[k] = sliced;
      }
    }
  }

  const safeHidden: Record<string, boolean> = {};
  if (rawLabels?.hiddenBeadIds && typeof rawLabels.hiddenBeadIds === 'object') {
    for (const [k, v] of Object.entries(rawLabels.hiddenBeadIds)) {
      if (v === true) safeHidden[k] = true;
    }
  }

  const safeDescriptions: Record<string, BeadDescriptionOverride> = {};
  if (raw.descriptions && typeof raw.descriptions === 'object') {
    for (const [k, v] of Object.entries(raw.descriptions)) {
      if (v && typeof v === 'object') {
        const title = typeof v.title === 'string' ? v.title.slice(0, 160) : '';
        const text = typeof v.text === 'string' ? v.text.slice(0, 1200) : '';
        if (title.trim() || text.trim()) {
          safeDescriptions[k] = { title, text };
        }
      }
    }
  }

  return {
    colors: {
      cross: sanitizeColorString(rawColors.cross, def.colors.cross),
      large: sanitizeColorString(rawColors.large, def.colors.large),
      small: sanitizeColorString(rawColors.small, def.colors.small),
      cord: sanitizeColorString(rawColors.cord, def.colors.cord),
      byBeadId: safeByBeadColor,
    },
    labels: {
      byKind: safeByKind,
      byBeadId: safeByBeadLabel,
      showLetters: rawLabels?.showLetters !== false,
      hiddenBeadIds: safeHidden,
    },
    descriptions: safeDescriptions,
  };
}

export function buildPresetExportObject(params: {
  scope: 'single' | 'all';
  layout: RosaryLayoutType;
  language: RosaryLanguage;
  theme: RosaryColorTheme;
  variationsConfig: Record<string, VariationConfig>;
  name?: string;
  description?: string;
}): RosaryPresetFile {
  const activeVariationId = getVariationId(params.layout, params.language, params.theme);
  const exportedMap: Record<string, VariationConfig> = {};

  if (params.scope === 'single') {
    exportedMap[activeVariationId] =
      params.variationsConfig[activeVariationId] ??
      createDefaultVariationConfig(params.language, params.theme);
  } else {
    for (const v of ALL_24_VARIATIONS) {
      exportedMap[v.id] =
        params.variationsConfig[v.id] ??
        createDefaultVariationConfig(v.language, v.theme);
    }
  }

  return {
    format: 'rosarium-visualizations',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    name:
      params.name ||
      (params.scope === 'single'
        ? `Rosarium — ${activeVariationId}`
        : 'Rosarium — 24 Wersje Wizualizacji'),
    description: params.description,
    scope: params.scope,
    activeVariationId,
    layout: params.layout,
    language: params.language,
    theme: params.theme,
    variationsConfig: exportedMap,
  };
}

export function downloadPresetJsonFile(preset: RosaryPresetFile): void {
  const json = JSON.stringify(preset, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download =
    preset.scope === 'single'
      ? `rosarium-wariant-${preset.activeVariationId}.json`
      : 'rosarium-wizualizacje-24-wersje.json';
  a.click();
  URL.revokeObjectURL(url);
}

export interface ParsedPresetResult {
  preset: RosaryPresetFile;
  importedCount: number;
}

export function parsePresetJson(
  rawText: string,
  fallbackContext: {
    layout: RosaryLayoutType;
    language: RosaryLanguage;
    theme: RosaryColorTheme;
  }
): ParsedPresetResult | null {
  try {
    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return null;

    const layout: RosaryLayoutType =
      typeof parsed.layout === 'string' &&
      LAYOUT_ORDER.includes(parsed.layout as RosaryLayoutType)
        ? (parsed.layout as RosaryLayoutType)
        : fallbackContext.layout;
    const language: RosaryLanguage =
      typeof parsed.language === 'string' &&
      LANGUAGE_ORDER.includes(parsed.language as RosaryLanguage)
        ? (parsed.language as RosaryLanguage)
        : fallbackContext.language;
    const theme: RosaryColorTheme =
      typeof parsed.theme === 'string' &&
      THEME_ORDER.includes(parsed.theme as RosaryColorTheme)
        ? (parsed.theme as RosaryColorTheme)
        : fallbackContext.theme;

    const sanitizedMap: Record<string, VariationConfig> = {};

    // Standard Rosarium preset file with variationsConfig map
    if (parsed.variationsConfig && typeof parsed.variationsConfig === 'object') {
      const rawMap = parsed.variationsConfig as Record<string, Partial<VariationConfig>>;
      for (const v of ALL_24_VARIATIONS) {
        if (rawMap[v.id] && typeof rawMap[v.id] === 'object') {
          sanitizedMap[v.id] = sanitizeVariationConfig(
            rawMap[v.id],
            v.language,
            v.theme
          );
        }
      }
    } else if (parsed.colors || parsed.labels) {
      // Graceful fallback: a bare single VariationConfig JSON
      const targetId = getVariationId(layout, language, theme);
      sanitizedMap[targetId] = sanitizeVariationConfig(
        parsed as Partial<VariationConfig>,
        language,
        theme
      );
    }

    const keys = Object.keys(sanitizedMap);
    if (keys.length === 0) return null;

    const rawActiveId =
      typeof parsed.activeVariationId === 'string' && sanitizedMap[parsed.activeVariationId]
        ? parsed.activeVariationId
        : keys[0];
    const matchedActiveVar = ALL_24_VARIATIONS.find((v) => v.id === rawActiveId);

    const preset: RosaryPresetFile = {
      format: 'rosarium-visualizations',
      schemaVersion: 1,
      exportedAt:
        typeof parsed.exportedAt === 'string'
          ? parsed.exportedAt
          : new Date().toISOString(),
      name:
        typeof parsed.name === 'string' && parsed.name.trim()
          ? parsed.name.trim().slice(0, 120)
          : 'Rosarium Preset',
      description:
        typeof parsed.description === 'string'
          ? parsed.description.trim().slice(0, 400)
          : undefined,
      scope: parsed.scope === 'single' || keys.length === 1 ? 'single' : 'all',
      activeVariationId: rawActiveId,
      layout: matchedActiveVar ? matchedActiveVar.layout : layout,
      language: matchedActiveVar ? matchedActiveVar.language : language,
      theme: matchedActiveVar ? matchedActiveVar.theme : theme,
      variationsConfig: sanitizedMap,
    };

    return {
      preset,
      importedCount: keys.length,
    };
  } catch {
    return null;
  }
}
