import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  FileCode2,
  FileText,
  LayoutGrid,
  Mail,
  Palette,
  Phone,
  RotateCcw,
} from 'lucide-react';
import {
  ActiveTab,
  BeadColors,
  BeadDescriptionOverride,
  BeadKind,
  BeadNode,
  CustomLabels,
  NovenaState,
  PrayerMode,
  RosaryColorModel,
  RosaryColorTheme,
  RosaryLanguage,
  RosaryLayoutType,
  RosaryPartId,
  RosaryPresetFile,
  RosaryVariation,
  VariationConfig,
  VisualPresetMode,
} from './types/rosary';
import {
  ALL_24_VARIATIONS,
  createDefaultVariationConfig,
  DEFAULT_BEAD_LABELS,
  DEFAULT_THEME_BEAD_COLORS,
  getVariationId,
  LANGUAGE_ORDER,
  LANGUAGE_PACKS,
  LAYOUT_ORDER,
  PART_ARTWORK,
  PART_ORDER,
  PRAYER_MODE_ORDER,
  THEME_ORDER,
} from './data/rosaryData';
import { BUILT_IN_PROPOSED_PRESET } from './data/proposedVisualization';
import {
  applyColorModelToVariationConfig,
  buildRosaryGeometry,
  sliceBeadLabel,
} from './utils/rosaryGeometry';
import {
  buildPresetExportObject,
  downloadPresetJsonFile,
  parsePresetJson,
  sanitizeVariationConfig,
} from './utils/visualizationPresets';
import { buildStandaloneHtml } from './utils/standaloneHtmlExporter';
import {
  generateAll24VariationsPdf,
  generateSingleVariationPdf,
} from './utils/rosaryPdfGenerator';
import { RosaryDiagram } from './components/RosaryDiagram';
import { VisualEditorPanel } from './components/VisualEditorPanel';
import { VariationsGallery } from './components/VariationsGallery';
import {
  SilenceTimer,
  SILENCE_JUNCTION_STEP,
  SILENCE_TOTAL_STEPS,
  getMysteryNumberForSilenceStep,
  mapDiagramSelectionToSilenceStep,
  mapSilenceStepToDiagram,
} from './components/SilenceTimer';
import { NovenaTracker } from './components/NovenaTracker';
import { PrayerAudioPlayer } from './components/PrayerAudioPlayer';
import { VariantLegend } from './components/VariantLegend';
import { VisualModeSwitcher } from './components/VisualModeSwitcher';

const STORAGE_KEY = 'rosarium_illustrated_state_v2';
const LEGACY_STORAGE_KEY = 'rosarium_illustrated_state_v1';
const PROPOSED_STORAGE_KEY = 'rosarium_proposed_preview_v1';

const VISUAL_PRESET_MODES: VisualPresetMode[] = ['default', 'proposed', 'personal'];

interface PersistedAppState {
  layout: RosaryLayoutType;
  language: RosaryLanguage;
  theme: RosaryColorTheme;
  prayerMode: PrayerMode;
  visualPresetMode?: VisualPresetMode;
  colorModel?: RosaryColorModel;
  activePart: RosaryPartId;
  variationsConfig: Record<string, VariationConfig>;
  novena: NovenaState;
}

function getDefaultNovena(): NovenaState {
  return {
    startDate: new Date().toISOString().slice(0, 10),
    currentDay: 1,
    intention: '',
    completedPartsByDay: {},
    completedDays: [],
  };
}

function loadLocalProposal(): RosaryPresetFile | null {
  try {
    const raw = window.localStorage.getItem(PROPOSED_STORAGE_KEY);
    if (!raw) return null;
    const parsed = parsePresetJson(raw, {
      layout: 'circle-full',
      language: 'pl',
      theme: 'alabaster',
    });
    return parsed ? parsed.preset : null;
  } catch {
    return null;
  }
}

function readThemeFromUrl(): RosaryColorTheme | null {
  try {
    const param = (new URLSearchParams(window.location.search).get('theme') || '').trim().toLowerCase();
    if (param === 'dark' || param === 'nocturnal') return 'nocturnal';
    if (param === 'light' || param === 'alabaster') return 'alabaster';
  } catch {
    // ignore
  }
  return null;
}

function loadInitialState(): PersistedAppState {
  const urlTheme = readThemeFromUrl();
  const fallback: PersistedAppState = {
    layout: 'circle-full',
    language: 'pl',
    theme: urlTheme ?? 'alabaster',
    prayerMode: 'rosary',
    activePart: 'joyful',
    variationsConfig: {},
    novena: getDefaultNovena(),
  };

  try {
    const rawV2 = window.localStorage.getItem(STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<PersistedAppState>;
      const lang: RosaryLanguage =
        parsed.language && LANGUAGE_ORDER.includes(parsed.language)
          ? parsed.language
          : fallback.language;
      const theme: RosaryColorTheme =
        urlTheme ??
        (parsed.theme && THEME_ORDER.includes(parsed.theme)
          ? parsed.theme
          : fallback.theme);
      const layout: RosaryLayoutType =
        parsed.layout && LAYOUT_ORDER.includes(parsed.layout)
          ? parsed.layout
          : fallback.layout;
      const prayerMode: PrayerMode =
        parsed.prayerMode && PRAYER_MODE_ORDER.includes(parsed.prayerMode)
          ? parsed.prayerMode
          : fallback.prayerMode;
      const activePart: RosaryPartId =
        parsed.activePart && PART_ORDER.includes(parsed.activePart)
          ? parsed.activePart
          : fallback.activePart;
      const visualPresetMode: VisualPresetMode =
        parsed.visualPresetMode &&
        VISUAL_PRESET_MODES.includes(parsed.visualPresetMode)
          ? parsed.visualPresetMode
          : Object.keys(parsed.variationsConfig ?? {}).length > 0
          ? 'personal'
          : 'default';
      const colorModel: RosaryColorModel =
        parsed.colorModel === 'cmyk' ? 'cmyk' : 'rgba';

      const sanitizedMap: Record<string, VariationConfig> = {};
      if (parsed.variationsConfig) {
        for (const v of ALL_24_VARIATIONS) {
          if (parsed.variationsConfig[v.id]) {
            sanitizedMap[v.id] = sanitizeVariationConfig(
              parsed.variationsConfig[v.id],
              v.language,
              v.theme
            );
          }
        }
      }

      return {
        layout,
        language: lang,
        theme,
        prayerMode,
        visualPresetMode,
        colorModel,
        activePart,
        variationsConfig: sanitizedMap,
        novena: parsed.novena
          ? {
              ...getDefaultNovena(),
              ...parsed.novena,
              currentDay: Math.min(54, Math.max(1, Number(parsed.novena.currentDay) || 1)),
            }
          : getDefaultNovena(),
      };
    }

    // One-time seamless migration from legacy single-config localStorage
    const rawLegacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!rawLegacy) return fallback;
    const legacy = JSON.parse(rawLegacy) as {
      layout?: RosaryLayoutType;
      language?: RosaryLanguage;
      theme?: RosaryColorTheme;
      activePart?: RosaryPartId;
      colors?: BeadColors;
      labels?: CustomLabels;
      novena?: NovenaState;
    };
    const lang: RosaryLanguage =
      legacy.language && LANGUAGE_ORDER.includes(legacy.language)
        ? legacy.language
        : fallback.language;
    const theme: RosaryColorTheme =
      urlTheme ??
      (legacy.theme && THEME_ORDER.includes(legacy.theme)
        ? legacy.theme
        : fallback.theme);
    const layout: RosaryLayoutType =
      legacy.layout && LAYOUT_ORDER.includes(legacy.layout)
        ? legacy.layout
        : fallback.layout;
    const activePart: RosaryPartId =
      legacy.activePart && PART_ORDER.includes(legacy.activePart)
        ? legacy.activePart
        : fallback.activePart;

    const activeVarId = getVariationId(layout, lang, theme);
    return {
      layout,
      language: lang,
      theme,
      prayerMode: 'rosary',
      activePart,
      variationsConfig: {
        [activeVarId]: sanitizeVariationConfig(
          { colors: legacy.colors, labels: legacy.labels, descriptions: {} },
          lang,
          theme
        ),
      },
      novena: legacy.novena
        ? {
            ...getDefaultNovena(),
            ...legacy.novena,
            currentDay: Math.min(54, Math.max(1, Number(legacy.novena.currentDay) || 1)),
          }
        : getDefaultNovena(),
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);

  const [tab, setTab] = useState<ActiveTab>('diagram');
  const [layout, setLayout] = useState<RosaryLayoutType>(initial.layout);
  const [language, setLanguage] = useState<RosaryLanguage>(initial.language);
  const [theme, setTheme] = useState<RosaryColorTheme>(initial.theme);
  const [prayerMode, setPrayerMode] = useState<PrayerMode>(initial.prayerMode);
  const [visualPresetMode, setVisualPresetMode] = useState<VisualPresetMode>(
    initial.visualPresetMode ?? 'default'
  );
  const [colorModel, setColorModel] = useState<RosaryColorModel>(
    initial.colorModel ?? 'rgba'
  );
  const [activePart, setActivePart] = useState<RosaryPartId>(initial.activePart);
  const [variationsConfig, setVariationsConfig] = useState<
    Record<string, VariationConfig>
  >(initial.variationsConfig);
  const [novena, setNovena] = useState<NovenaState>(initial.novena);

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [activeDecadeNum, setActiveDecadeNum] = useState<number>(1);
  const [showClosingPrayer, setShowClosingPrayer] = useState<boolean>(false);
  const [invocationTaps, setInvocationTaps] = useState<number>(0);
  const [playAllActive, setPlayAllActive] = useState<boolean>(false);
  const [playAllAutoStartToken, setPlayAllAutoStartToken] = useState<number>(0);
  const [silenceStep, setSilenceStep] = useState<number>(0); // 0 = Cross (3 min), 1..59 = 59 beads (30 s each)
  const [silenceAutoStartToken, setSilenceAutoStartToken] = useState<number>(0);
  const [relaxingMusicEnabled, setRelaxingMusicEnabled] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('rosarium_silence_music_v1') === '1';
    } catch {
      return false;
    }
  });
  const handleToggleRelaxingMusic = (enabled: boolean) => {
    setRelaxingMusicEnabled(enabled);
    try {
      window.localStorage.setItem('rosarium_silence_music_v1', enabled ? '1' : '0');
    } catch {
      // ignore
    }
  };
  const [artworkError, setArtworkError] = useState<Record<string, boolean>>({});
  const [pdfProgress, setPdfProgress] = useState<{ current: number; total: number } | null>(null);
  const [exportingSinglePdfId, setExportingSinglePdfId] = useState<string | null>(null);
  const [presetNotice, setPresetNotice] = useState<{
    kind: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [localProposal, setLocalProposal] = useState<RosaryPresetFile | null>(() =>
    loadLocalProposal()
  );

  const svgRef = useRef<SVGSVGElement | null>(null);
  const proposedFileInputRef = useRef<HTMLInputElement | null>(null);
  const pendingProposalVariationIdRef = useRef<string | null>(null);

  const pack = LANGUAGE_PACKS[language];
  const geometry = useMemo(() => buildRosaryGeometry(layout), [layout]);

  const isSilenceRosary = prayerMode === 'rosary' && activePart === 'silence';
  const silenceDiagramPos = useMemo(
    () => mapSilenceStepToDiagram(silenceStep, layout),
    [silenceStep, layout]
  );

  const effectiveActiveIndex = isSilenceRosary
    ? silenceDiagramPos.activeIndex
    : activeIndex;
  const effectiveActiveDecadeNum = isSilenceRosary
    ? silenceDiagramPos.activeDecadeNum
    : activeDecadeNum;

  const safeActiveIndex = Math.min(effectiveActiveIndex, geometry.nodes.length - 1);
  const selectedNode: BeadNode = geometry.nodes[safeActiveIndex] ?? geometry.nodes[0];

  const currentVariation = useMemo(() => {
    return (
      ALL_24_VARIATIONS.find(
        (v) => v.layout === layout && v.language === language && v.theme === theme
      ) ?? ALL_24_VARIATIONS[0]
    );
  }, [layout, language, theme]);

  const activeProposal: RosaryPresetFile | null =
    localProposal ?? BUILT_IN_PROPOSED_PRESET;

  // Resolve the independent configuration for the currently active variation
  const activeVariationConfig: VariationConfig = useMemo(() => {
    const raw =
      visualPresetMode === 'default'
        ? createDefaultVariationConfig(language, theme)
        : visualPresetMode === 'proposed'
        ? activeProposal?.variationsConfig[currentVariation.id] ??
          createDefaultVariationConfig(language, theme)
        : variationsConfig[currentVariation.id] ??
          createDefaultVariationConfig(language, theme);
    return applyColorModelToVariationConfig(raw, colorModel);
  }, [visualPresetMode, activeProposal, variationsConfig, currentVariation.id, language, theme, colorModel]);

  const colors = activeVariationConfig.colors;
  const labels = activeVariationConfig.labels;
  const descriptions = activeVariationConfig.descriptions;

  // Sync Tailwind dark class with selected color version (Wersja I vs Wersja II)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'nocturnal');
    document.documentElement.lang = language;
  }, [theme, language]);

  // Listen for live theme synchronization from parent window (widokinaraj.pl / wnr365)
  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      const data = ev.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'DROGA365_SET_THEME' && (data.theme === 'dark' || data.theme === 'light')) {
        const next: RosaryColorTheme = data.theme === 'dark' ? 'nocturnal' : 'alabaster';
        setTheme((prev) => (prev === next ? prev : next));
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  // Notify parent iframe host when user switches theme inside rosa-pomp
  useEffect(() => {
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(
          { type: 'ROSA_POMP_THEME_CHANGED', theme: theme === 'nocturnal' ? 'dark' : 'light' },
          '*'
        );
      }
    } catch {
      // ignore
    }
  }, [theme]);

  // Persist all 24 independent variations locally in localStorage (zero Firebase)
  useEffect(() => {
    const data: PersistedAppState = {
      layout,
      language,
      theme,
      prayerMode,
      visualPresetMode,
      colorModel,
      activePart,
      variationsConfig,
      novena,
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [layout, language, theme, prayerMode, visualPresetMode, colorModel, activePart, variationsConfig, novena]);

  // Clamp activeIndex whenever layout changes
  useEffect(() => {
    setActiveIndex((prev) => Math.min(prev, geometry.nodes.length - 1));
  }, [geometry.nodes.length]);

  const updateCurrentVariationConfig = (
    updater: (prev: VariationConfig) => VariationConfig
  ) => {
    const varId = currentVariation.id;
    const seedFromActive = visualPresetMode !== 'personal' ? activeVariationConfig : null;
    if (visualPresetMode !== 'personal') {
      setVisualPresetMode('personal');
    }
    setVariationsConfig((prevMap) => {
      const base =
        seedFromActive ??
        prevMap[varId] ??
        createDefaultVariationConfig(language, theme);
      return {
        ...prevMap,
        [varId]: updater(base),
      };
    });
  };

  const handleChangeLanguage = (nextLang: RosaryLanguage) => {
    setLanguage(nextLang);
  };

  const handleChangeTheme = (nextTheme: RosaryColorTheme) => {
    setTheme(nextTheme);
  };

  const handleSelectVariation = (
    variation: RosaryVariation,
    openInEditor = false
  ) => {
    setLayout(variation.layout);
    setLanguage(variation.language);
    setTheme(variation.theme);
    setActiveIndex(0);
    setShowClosingPrayer(false);
    setTab(openInEditor ? 'editor' : 'diagram');
  };

  const handleChangeColors = (next: BeadColors) => {
    updateCurrentVariationConfig((prev) => ({
      ...prev,
      colors: next,
    }));
  };

  const handleChangeSingleBeadColor = (beadId: string, color: string | null) => {
    updateCurrentVariationConfig((prev) => {
      const nextByBeadId = { ...(prev.colors.byBeadId ?? {}) };
      if (!color) {
        delete nextByBeadId[beadId];
      } else {
        nextByBeadId[beadId] = color;
      }
      return {
        ...prev,
        colors: {
          ...prev.colors,
          byBeadId: nextByBeadId,
        },
      };
    });
  };

  const handleResetColors = () => {
    updateCurrentVariationConfig((prev) => ({
      ...prev,
      colors: { ...DEFAULT_THEME_BEAD_COLORS[theme], byBeadId: {} },
    }));
  };

  const handleToggleShowLetters = (show: boolean) => {
    updateCurrentVariationConfig((prev) => ({
      ...prev,
      labels: {
        ...prev.labels,
        showLetters: show,
      },
    }));
  };

  const handleChangeKindLabel = (kind: BeadKind, value: string) => {
    updateCurrentVariationConfig((prev) => ({
      ...prev,
      labels: {
        ...prev.labels,
        byKind: {
          ...prev.labels.byKind,
          [kind]: sliceBeadLabel(value),
        },
      },
    }));
  };

  const handleChangeSingleBeadLabel = (beadId: string, value: string) => {
    updateCurrentVariationConfig((prev) => {
      const nextByBeadId = { ...prev.labels.byBeadId };
      const nextHidden = { ...(prev.labels.hiddenBeadIds ?? {}) };
      delete nextHidden[beadId];
      const cleaned = sliceBeadLabel(value);
      if (!cleaned) {
        delete nextByBeadId[beadId];
      } else {
        nextByBeadId[beadId] = cleaned;
      }
      return {
        ...prev,
        labels: {
          ...prev.labels,
          byBeadId: nextByBeadId,
          hiddenBeadIds: nextHidden,
        },
      };
    });
  };

  const handleToggleSingleBeadHiddenLetter = (beadId: string, hidden: boolean) => {
    updateCurrentVariationConfig((prev) => {
      const nextHidden = { ...(prev.labels.hiddenBeadIds ?? {}) };
      if (hidden) {
        nextHidden[beadId] = true;
      } else {
        delete nextHidden[beadId];
      }
      return {
        ...prev,
        labels: {
          ...prev.labels,
          hiddenBeadIds: nextHidden,
        },
      };
    });
  };

  const handleClearSingleBeadLetter = (beadId: string) => {
    updateCurrentVariationConfig((prev) => {
      const nextByBeadId = { ...prev.labels.byBeadId };
      const nextHidden = { ...(prev.labels.hiddenBeadIds ?? {}) };
      delete nextByBeadId[beadId];
      delete nextHidden[beadId];
      return {
        ...prev,
        labels: {
          ...prev.labels,
          byBeadId: nextByBeadId,
          hiddenBeadIds: nextHidden,
        },
      };
    });
  };

  const handleChangeSingleBeadDescription = (
    beadId: string,
    patch: BeadDescriptionOverride
  ) => {
    updateCurrentVariationConfig((prev) => {
      const nextDescriptions = { ...(prev.descriptions ?? {}) };
      const hasTitle = Boolean(patch.title && patch.title.length > 0);
      const hasText = Boolean(patch.text && patch.text.length > 0);
      if (!hasTitle && !hasText) {
        delete nextDescriptions[beadId];
      } else {
        nextDescriptions[beadId] = {
          title: patch.title ?? '',
          text: patch.text ?? '',
        };
      }
      return {
        ...prev,
        descriptions: nextDescriptions,
      };
    });
  };

  const handleClearSingleBeadDescription = (beadId: string) => {
    updateCurrentVariationConfig((prev) => {
      const nextDescriptions = { ...(prev.descriptions ?? {}) };
      delete nextDescriptions[beadId];
      return {
        ...prev,
        descriptions: nextDescriptions,
      };
    });
  };

  const handleResetAllLabels = () => {
    updateCurrentVariationConfig((prev) => ({
      ...prev,
      labels: {
        byKind: { ...DEFAULT_BEAD_LABELS[language] },
        byBeadId: {},
        showLetters: true,
        hiddenBeadIds: {},
      },
    }));
  };

  const handleResetSingleVariation = (variationId: string) => {
    const matched = ALL_24_VARIATIONS.find((v) => v.id === variationId);
    setVariationsConfig((prevMap) => {
      const nextMap = { ...prevMap };
      delete nextMap[variationId];
      return nextMap;
    });
    const labelNum = matched
      ? `#${String(matched.number).padStart(2, '0')}`
      : variationId;
    setPresetNotice({
      kind: 'ok',
      text: `${pack.presets.restoredVariantDefaultNotice} ${labelNum}.`,
    });
  };

  const handleResetCurrentVariation = () => {
    handleResetSingleVariation(currentVariation.id);
  };

  const applyProposedVariantConfig = (
    variationId: string,
    proposedVariantConfig: VariationConfig
  ) => {
    const matched = ALL_24_VARIATIONS.find((v) => v.id === variationId);
    const cloned: VariationConfig = {
      colors: {
        ...proposedVariantConfig.colors,
        byBeadId: { ...(proposedVariantConfig.colors.byBeadId ?? {}) },
      },
      labels: {
        byKind: { ...proposedVariantConfig.labels.byKind },
        byBeadId: { ...(proposedVariantConfig.labels.byBeadId ?? {}) },
        showLetters: proposedVariantConfig.labels.showLetters !== false,
        hiddenBeadIds: { ...(proposedVariantConfig.labels.hiddenBeadIds ?? {}) },
      },
      descriptions: { ...(proposedVariantConfig.descriptions ?? {}) },
    };
    setVariationsConfig((prevMap) => ({
      ...prevMap,
      [variationId]: cloned,
    }));
    const labelNum = matched
      ? `#${String(matched.number).padStart(2, '0')}`
      : variationId;
    setPresetNotice({
      kind: 'ok',
      text: `${pack.presets.restoredVariantProposedNotice} ${labelNum}.`,
    });
  };

  const handleRestoreProposedForVariation = (variationId: string) => {
    const proposedVariantConfig = activeProposal?.variationsConfig[variationId];
    if (!proposedVariantConfig) {
      pendingProposalVariationIdRef.current = variationId;
      proposedFileInputRef.current?.click();
      return;
    }
    applyProposedVariantConfig(variationId, proposedVariantConfig);
  };

  const handleRestoreProposedForAllVariations = () => {
    if (!activeProposal || Object.keys(activeProposal.variationsConfig).length === 0) {
      pendingProposalVariationIdRef.current = null;
      proposedFileInputRef.current?.click();
      return;
    }
    const nextMap: Record<string, VariationConfig> = {};
    for (const v of ALL_24_VARIATIONS) {
      const cfg = activeProposal.variationsConfig[v.id];
      if (!cfg) continue;
      nextMap[v.id] = {
        colors: {
          ...cfg.colors,
          byBeadId: { ...(cfg.colors.byBeadId ?? {}) },
        },
        labels: {
          byKind: { ...cfg.labels.byKind },
          byBeadId: { ...(cfg.labels.byBeadId ?? {}) },
          showLetters: cfg.labels.showLetters !== false,
          hiddenBeadIds: { ...(cfg.labels.hiddenBeadIds ?? {}) },
        },
        descriptions: { ...(cfg.descriptions ?? {}) },
      };
    }
    setVariationsConfig((prevMap) => ({
      ...prevMap,
      ...nextMap,
    }));
    setVisualPresetMode('proposed');
    setPresetNotice({ kind: 'ok', text: pack.proposed.appliedNotice });
  };

  const handleResetAllVariations = () => {
    setVariationsConfig({});
    setVisualPresetMode('default');
    setPresetNotice({ kind: 'ok', text: pack.presets.resetAllDoneNotice });
  };

  const handleExportPresetJson = (scope: 'single' | 'all') => {
    const preset = buildPresetExportObject({
      scope,
      layout,
      language,
      theme,
      variationsConfig,
    });
    downloadPresetJsonFile(preset);
    setPresetNotice({ kind: 'ok', text: pack.presets.exportSuccessNotice });
  };

  const handleImportPresetJsonFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parsePresetJson(text, { layout, language, theme });
      if (!parsed) {
        setPresetNotice({ kind: 'err', text: pack.presets.importError });
        return;
      }
      setVariationsConfig((prev) => ({
        ...prev,
        ...parsed.preset.variationsConfig,
      }));
      setLayout(parsed.preset.layout);
      setLanguage(parsed.preset.language);
      setTheme(parsed.preset.theme);
      setActiveIndex(0);
      setShowClosingPrayer(false);
      setPresetNotice({
        kind: 'ok',
        text:
          parsed.importedCount === 1
            ? pack.presets.importSuccessSingle
            : `${pack.presets.importSuccessAll} (${parsed.importedCount} / 24).`,
      });
    };
    reader.readAsText(file);
  };

  const handleLoadLocalProposal = (preset: RosaryPresetFile) => {
    setLocalProposal(preset);
    try {
      window.localStorage.setItem(PROPOSED_STORAGE_KEY, JSON.stringify(preset));
    } catch {
      // Ignore quota error
    }
  };

  const handleLoadProposalJsonFile = (file: File) => {
    const targetVarId = pendingProposalVariationIdRef.current ?? currentVariation.id;
    pendingProposalVariationIdRef.current = null;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parsePresetJson(text, { layout, language, theme });
      if (!parsed) {
        setPresetNotice({ kind: 'err', text: pack.presets.importError });
        return;
      }
      handleLoadLocalProposal(parsed.preset);
      const targetCfg = parsed.preset.variationsConfig[targetVarId];
      if (targetCfg) {
        applyProposedVariantConfig(targetVarId, targetCfg);
      } else {
        setPresetNotice({ kind: 'ok', text: pack.proposed.appliedNotice });
      }
    };
    reader.readAsText(file);
  };

  const handleSelectBead = (node: BeadNode) => {
    setShowClosingPrayer(false);
    if (isSilenceRosary) {
      const nextStep = mapDiagramSelectionToSilenceStep(
        node.index,
        effectiveActiveDecadeNum,
        layout
      );
      setSilenceStep(nextStep);
      const pos = mapSilenceStepToDiagram(nextStep, layout);
      setActiveIndex(pos.activeIndex);
      setActiveDecadeNum(pos.activeDecadeNum);
      return;
    }
    setActiveIndex(node.index);
    if (layout === 'circle-full' && node.decadeIndex !== undefined) {
      setActiveDecadeNum(node.decadeIndex + 1);
    }
  };

  const advanceToNextPartInPlayAll = () => {
    if (prayerMode !== 'rosary') {
      setPlayAllActive(false);
      return;
    }
    markPartCompletedToday(activePart);
    const currentIdx = PART_ORDER.indexOf(activePart);
    const nextIdx = currentIdx + 1;
    if (nextIdx >= PART_ORDER.length) {
      setPlayAllActive(false);
      return;
    }
    const nextPart = PART_ORDER[nextIdx];
    setActivePart(nextPart);
    setActiveIndex(0);
    setActiveDecadeNum(1);
    setShowClosingPrayer(false);
    setInvocationTaps(0);
    if (nextPart === 'silence') {
      setSilenceStep(0);
      setSilenceAutoStartToken((t) => t + 1);
    } else {
      setPlayAllAutoStartToken((t) => t + 1);
    }
  };

  const handleStartPlayAll = () => {
    setPlayAllActive(true);
    setActivePart(PART_ORDER[0]);
    setActiveIndex(0);
    setActiveDecadeNum(1);
    setSilenceStep(0);
    setShowClosingPrayer(false);
    setInvocationTaps(0);
    setPlayAllAutoStartToken((t) => t + 1);
  };

  const handleStopPlayAll = () => {
    setPlayAllActive(false);
  };

  const handleStepNext = () => {
    if (showClosingPrayer) {
      if (playAllActive && prayerMode === 'rosary') {
        advanceToNextPartInPlayAll();
      }
      return;
    }
    if (isSilenceRosary) {
      if (silenceStep < SILENCE_TOTAL_STEPS - 1) {
        setSilenceStep((s) => Math.min(SILENCE_TOTAL_STEPS - 1, s + 1));
      } else if (playAllActive) {
        advanceToNextPartInPlayAll();
      } else {
        setShowClosingPrayer(true);
        setInvocationTaps(0);
      }
      return;
    }
    if (safeActiveIndex < geometry.nodes.length - 1) {
      const nextNode = geometry.nodes[safeActiveIndex + 1];
      setActiveIndex(nextNode.index);
      if (layout === 'circle-full' && nextNode.decadeIndex !== undefined) {
        setActiveDecadeNum(nextNode.decadeIndex + 1);
      }
    } else if (layout !== 'circle-full' && activeDecadeNum < 5) {
      // Advance to the next mystery on single-decade layouts
      setActiveDecadeNum((d) => d + 1);
      const mysteryStartIndex = geometry.nodes.findIndex(
        (n) => n.kind === 'large-mystery'
      );
      setActiveIndex(
        mysteryStartIndex >= 0
          ? mysteryStartIndex
          : layout === 'cross-ten'
          ? 1
          : 0
      );
    } else {
      setShowClosingPrayer(true);
      setInvocationTaps(0);
    }
  };

  const handleStepPrev = () => {
    if (showClosingPrayer) {
      setShowClosingPrayer(false);
      return;
    }
    if (isSilenceRosary) {
      if (silenceStep > 0) {
        setSilenceStep((s) => Math.max(0, s - 1));
      }
      return;
    }
    if (safeActiveIndex > 0) {
      const prevNode = geometry.nodes[safeActiveIndex - 1];
      setActiveIndex(prevNode.index);
      if (layout === 'circle-full' && prevNode.decadeIndex !== undefined) {
        setActiveDecadeNum(prevNode.decadeIndex + 1);
      }
    } else if (layout !== 'circle-full' && activeDecadeNum > 1) {
      setActiveDecadeNum((d) => d - 1);
      setActiveIndex(geometry.nodes.length - 1);
    }
  };

  const markPartCompletedToday = (partId: RosaryPartId) => {
    setNovena((prev) => {
      const day = prev.currentDay;
      const existing = prev.completedPartsByDay[day] || [];
      if (existing.includes(partId)) return prev;
      const nextParts = [...existing, partId];
      const nextCompletedDays =
        nextParts.length === PART_ORDER.length && !prev.completedDays.includes(day)
          ? [...prev.completedDays, day]
          : prev.completedDays;
      return {
        ...prev,
        completedPartsByDay: {
          ...prev.completedPartsByDay,
          [day]: nextParts,
        },
        completedDays: nextCompletedDays,
      };
    });
  };

  const handleExportSvg = () => {
    if (!svgRef.current) return;
    const clone = svgRef.current.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bgRect.setAttribute('width', '100%');
    bgRect.setAttribute('height', '100%');
    bgRect.setAttribute('fill', theme === 'nocturnal' ? '#101217' : '#F7F4EE');
    clone.insertBefore(bgRect, clone.firstChild);

    const serialized = new XMLSerializer().serializeToString(clone);
    const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rosarium-${layout}-${language}-${theme}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleChangeVisualPresetMode = (nextMode: VisualPresetMode) => {
    if (
      nextMode === 'proposed' &&
      (!activeProposal || Object.keys(activeProposal.variationsConfig).length === 0)
    ) {
      pendingProposalVariationIdRef.current = currentVariation.id;
      proposedFileInputRef.current?.click();
      return;
    }
    setVisualPresetMode(nextMode);
  };

  const handleChangeColorModel = (nextModel: RosaryColorModel) => {
    setColorModel(nextModel);
    if (visualPresetMode === 'default') {
      setVisualPresetMode('proposed');
    }
  };

  const effectiveVariationsConfig: Record<string, VariationConfig> = useMemo(() => {
    const base =
      visualPresetMode === 'default'
        ? {}
        : visualPresetMode === 'proposed'
        ? activeProposal?.variationsConfig ?? {}
        : variationsConfig;
    if (colorModel !== 'cmyk') return base;
    const mapped: Record<string, VariationConfig> = {};
    for (const [varId, cfg] of Object.entries(base)) {
      mapped[varId] = applyColorModelToVariationConfig(cfg, colorModel);
    }
    return mapped;
  }, [visualPresetMode, activeProposal, variationsConfig, colorModel]);

  const handleDownloadStandaloneHtml = () => {
    const html = buildStandaloneHtml({
      layout,
      language,
      theme,
      prayerMode,
      activePart,
      variationsConfig: effectiveVariationsConfig,
      novena,
    });
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rosarium-rozaniec-ilustrowany-${language}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadSingleVariationHtml = (
    variation: RosaryVariation,
    usePerVariantEdits = true
  ) => {
    const vPack = LANGUAGE_PACKS[variation.language];
    const numStr = String(variation.number).padStart(2, '0');
    const variantCfg =
      usePerVariantEdits && effectiveVariationsConfig[variation.id]
        ? effectiveVariationsConfig[variation.id]
        : createDefaultVariationConfig(variation.language, variation.theme);
    const html = buildStandaloneHtml({
      layout: variation.layout,
      language: variation.language,
      theme: variation.theme,
      prayerMode,
      activePart,
      variationsConfig: {
        [variation.id]: variantCfg,
      },
      novena,
      documentTitle: `Rosarium #${numStr} — ${vPack.layouts[variation.layout].short} (${vPack.langShort} · ${vPack.themes[variation.theme].short})`,
      storageKey: `rosarium_standalone_v2_${variation.id}`,
    });
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rosarium-wariant-${numStr}-${variation.layout}-${variation.language}-${variation.theme}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = async (usePerVariantEdits = true) => {
    if (pdfProgress !== null || exportingSinglePdfId !== null) return;
    setPdfProgress({ current: 1, total: 25 });
    try {
      await generateAll24VariationsPdf({
        uiLanguage: language,
        prayerMode,
        activeVariationId: currentVariation.id,
        variationsConfig: effectiveVariationsConfig,
        usePerVariantEdits,
        onProgress: (current, total) => setPdfProgress({ current, total }),
      });
    } finally {
      setPdfProgress(null);
    }
  };

  const handleExportSinglePdf = async (
    variation: RosaryVariation,
    usePerVariantEdits = true
  ) => {
    if (pdfProgress !== null || exportingSinglePdfId !== null) return;
    setExportingSinglePdfId(variation.id);
    try {
      await generateSingleVariationPdf(variation, {
        uiLanguage: language,
        prayerMode,
        activeVariationId: variation.id,
        variationsConfig: effectiveVariationsConfig,
        usePerVariantEdits,
      });
    } finally {
      setExportingSinglePdfId(null);
    }
  };

  // Determine current mystery / chaplet decade and prayer content for the active bead
  const nonSilencePart: Exclude<RosaryPartId, 'silence'> =
    activePart === 'silence' ? 'joyful' : activePart;
  const effectiveMysteryIdx =
    layout === 'circle-full'
      ? selectedNode.decadeIndex ?? 0
      : Math.min(4, Math.max(0, effectiveActiveDecadeNum - 1));
  const currentMystery =
    prayerMode === 'chaplet'
      ? pack.chaplet.decades[effectiveMysteryIdx]
      : pack.mysteries[nonSilencePart][effectiveMysteryIdx];

  const prayerContent = (() => {
    if (prayerMode === 'chaplet') {
      switch (selectedNode.prayerType) {
        case 'creed':
          if (layout === 'cross-ten') {
            return {
              title: pack.chaplet.titles.crossCompact,
              lead: pack.prayerTexts.signOfCross,
              body: pack.chaplet.texts.eternalFather,
            };
          }
          return {
            title: pack.chaplet.titles.cross,
            lead: pack.prayerTexts.signOfCross,
            body: pack.chaplet.texts.opening,
          };
        case 'our-father-intro':
          return {
            title: pack.chaplet.titles.ourFatherIntro,
            lead: null,
            body: pack.prayerTexts.ourFather,
          };
        case 'hail-mary-intro': {
          const idx = Math.min(2, Math.max(0, (selectedNode.introBeadNumber ?? 1) - 1));
          const introBodies = [
            pack.prayerTexts.hailMary,
            pack.prayerTexts.creed,
            pack.chaplet.texts.bloodAndWater,
          ];
          return {
            title: pack.chaplet.titles.smallIntro[idx],
            lead: null,
            body: introBodies[idx],
          };
        }
        case 'mystery-our-father':
          return {
            title: pack.chaplet.titles.eternalFather,
            lead: null,
            body: pack.chaplet.texts.eternalFather,
          };
        case 'hail-mary-decade':
        default:
          return {
            title: `${pack.chaplet.titles.sorrowfulPassion} (${selectedNode.beadInDecade ?? 1} / 10)`,
            lead: null,
            body: pack.chaplet.texts.sorrowfulPassion,
          };
      }
    }

    switch (selectedNode.prayerType) {
      case 'creed':
        return {
          title: pack.prayerTitles.creed,
          lead: `${pack.prayerTexts.signOfCross}\n\n${pack.prayerTexts.salveRegina}`,
          body: pack.prayerTexts.creed,
        };
      case 'our-father-intro':
        return {
          title: pack.prayerTitles.ourFatherIntro,
          lead: null,
          body: pack.prayerTexts.ourFather,
        };
      case 'hail-mary-intro': {
        const idx = Math.min(2, Math.max(0, (selectedNode.introBeadNumber ?? 1) - 1));
        const introIntentions: Record<RosaryLanguage, [string, string, string]> = {
          pl: ['O przymnożenie wiary.', 'O przymnożenie nadziei.', 'O przymnożenie miłości.'],
          en: ['For an increase in Faith.', 'For an increase in Hope.', 'For an increase in Charity.'],
          la: ['Pro augmento Fidei.', 'Pro augmento Spei.', 'Pro augmento Caritatis.'],
        };
        return {
          title: pack.prayerTitles.hailMaryIntro[idx],
          lead: introIntentions[language][idx],
          body: pack.prayerTexts.hailMary,
        };
      }
      case 'mystery-our-father': {
        const isFirstMysteryBead = effectiveMysteryIdx === 0;
        const transitionPrayers = isFirstMysteryBead
          ? pack.prayerTexts.gloryBe
          : `${pack.prayerTexts.gloryBe} ${pack.prayerTexts.fatima}`;
        return {
          title: pack.prayerTitles.mysteryOurFather,
          lead: `${transitionPrayers}\n${currentMystery.title}. ${currentMystery.reflection}`,
          body: pack.prayerTexts.ourFather,
        };
      }
      case 'hail-mary-decade':
      default:
        return {
          title: `${pack.prayerTitles.hailMaryDecade} (${selectedNode.beadInDecade ?? 1} / 10)`,
          lead: null,
          body: pack.prayerTexts.hailMary,
        };
    }
  })();

  const selectedCustomDesc = descriptions[selectedNode.id];
  const displayPrayerTitle =
    selectedCustomDesc?.title?.trim() || prayerContent.title;
  const displayPrayerBody =
    selectedCustomDesc?.text?.trim() || prayerContent.body;

  const isPetitionPhase = novena.currentDay <= 27;
  const pompeianTitle = isPetitionPhase
    ? pack.prayerTexts.pompeianPetitionTitle
    : pack.prayerTexts.pompeianThanksgivingTitle;
  const pompeianText = isPetitionPhase
    ? pack.prayerTexts.pompeianPetitionText
    : pack.prayerTexts.pompeianThanksgivingText;

  const isLastPartInOrder = PART_ORDER.indexOf(activePart) === PART_ORDER.length - 1;
  const isPlayAllIntermediateClosing =
    showClosingPrayer && playAllActive && prayerMode === 'rosary' && !isLastPartInOrder;

  const spokenStepKey = `${prayerMode}|${language}|${layout}|${activePart}|${effectiveMysteryIdx}|${
    showClosingPrayer ? (isPlayAllIntermediateClosing ? 'part-end' : 'closing') : selectedNode.id
  }`;
  const spokenPrayerText = (() => {
    if (showClosingPrayer) {
      if (prayerMode === 'chaplet') {
        return `${pack.chaplet.texts.holyGod} ${pack.chaplet.texts.holyGod} ${pack.chaplet.texts.holyGod} ${pack.chaplet.texts.closingOptional} ${pack.chaplet.texts.jesusITrust}`;
      }
      // W trybie całej Nowenny (5 części): po częściach 1–4 tylko Chwała Ojcu i O mój Jezu;
      // Pod Twoją Obronę + Modlitwa prośby/dziękczynna dopiero po odmówieniu wszystkich 5 części!
      if (isPlayAllIntermediateClosing) {
        return `${pack.prayerTexts.gloryBe} ${pack.prayerTexts.fatima}`;
      }
      return `${pack.prayerTexts.gloryBe} ${pack.prayerTexts.fatima} ${pack.prayerTexts.subTuum} ${pompeianText} ${pack.prayerTexts.tripleInvocationText} ${pack.prayerTexts.tripleInvocationText} ${pack.prayerTexts.tripleInvocationText}`;
    }
    if (selectedCustomDesc?.text?.trim()) {
      const customHead = selectedCustomDesc.title?.trim();
      return customHead
        ? `${customHead}. ${selectedCustomDesc.text.trim()}`
        : selectedCustomDesc.text.trim();
    }
    if (selectedNode.prayerType === 'mystery-our-father' && prayerMode === 'rosary') {
      const isFirstMysteryBead = effectiveMysteryIdx === 0;
      const transitionPrayers = isFirstMysteryBead
        ? pack.prayerTexts.gloryBe
        : `${pack.prayerTexts.gloryBe} ${pack.prayerTexts.fatima}`;
      return `${transitionPrayers} ${currentMystery.title}. ${currentMystery.reflection} ${prayerContent.body}`;
    }
    return `${prayerContent.lead ? `${prayerContent.lead} ` : ''}${prayerContent.body}`;
  })();

  const todayCompletedParts = novena.completedPartsByDay[novena.currentDay] || [];
  const isCurrentPartDoneToday = todayCompletedParts.includes(activePart);

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden bg-[#F7F4EE] text-[#1C1917] dark:bg-[#101217] dark:text-[#F2EDE4]">
      {/* Strict 3-Zone Top Bar Contract (non-sticky on mobile so fixed bottom tab bar stays <= 10% height) */}
      <header className="md:sticky md:top-0 z-30 border-b border-stone-200/90 dark:border-stone-800 bg-[#F7F4EE]/95 dark:bg-[#101217]/95 backdrop-blur-sm">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 h-14 md:h-16 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Single text brand wordmark */}
          <button
            type="button"
            onClick={() => setTab('diagram')}
            className="font-serif text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Rosarium
          </button>

          {/* Zone 2: 4 clean single-line text nav links (desktop/tablet; moved to thumb bottom bar on mobile) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7"
          >
            {(
              [
                ['diagram', pack.nav.diagram],
                ['editor', pack.nav.editor],
                ['gallery', pack.nav.gallery],
                ['novena', pack.nav.novena],
              ] as Array<[ActiveTab, string]>
            ).map(([key, label]) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 cursor-pointer ${
                    active
                      ? 'text-stone-900 dark:text-stone-50 border-amber-700 dark:border-amber-400'
                      : 'text-stone-600 dark:text-stone-400 border-transparent hover:text-stone-900 dark:hover:text-stone-100'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={() => setTab('novena')}
            className="inline-flex items-center min-h-[40px] sm:min-h-[38px] px-3.5 sm:px-4 py-2 rounded-lg text-xs font-semibold font-mono tabular-nums bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {pack.novena.dayLabel} {novena.currentDay} / 54
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-8 py-4 sm:py-8 space-y-5 sm:space-y-6">
        {/* Workspace Control Toolbar: 3 Layouts × 3 Languages × 2 Color Versions = 18 Variations */}
        <section
          aria-label="Rosary configuration toolbar"
          className="rounded-2xl bg-white/85 dark:bg-stone-900/80 border border-stone-200 dark:border-stone-800 p-3 sm:px-4 sm:py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4"
        >
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
            {/* 3 Layout Types — horizontally scrollable touch strip on narrow phones */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-stone-200/70 dark:bg-stone-800/90 overflow-x-auto no-scrollbar">
              {LAYOUT_ORDER.map((lay) => (
                <button
                  key={lay}
                  type="button"
                  onClick={() => setLayout(lay)}
                  className={`flex-1 sm:flex-none min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    layout === lay
                      ? 'bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 shadow-xs'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                  }`}
                >
                  {pack.layouts[lay].short}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5">
              {/* 3 Languages: PL / EN / LA */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-stone-200/70 dark:bg-stone-800/90 shrink-0">
                {LANGUAGE_ORDER.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => handleChangeLanguage(lang)}
                    className={`min-h-[40px] sm:min-h-[34px] min-w-[40px] sm:min-w-0 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      language === lang
                        ? 'bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 shadow-xs'
                        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                    }`}
                  >
                    {LANGUAGE_PACKS[lang].langShort}
                  </button>
                ))}
              </div>

              {/* 2 Color Versions */}
              <div className="flex-1 sm:flex-none flex items-center gap-1 p-1 rounded-xl bg-stone-200/70 dark:bg-stone-800/90 overflow-x-auto no-scrollbar">
                {THEME_ORDER.map((th) => (
                  <button
                    key={th}
                    type="button"
                    onClick={() => handleChangeTheme(th)}
                    className={`flex-1 sm:flex-none min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      theme === th
                        ? 'bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 shadow-xs'
                        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                    }`}
                  >
                    {pack.themes[th].short}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Unboxed variant metadata + PDF & Standalone HTML downloads */}
          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 pt-2 border-t border-stone-200/80 dark:border-stone-800 lg:pt-0 lg:border-t-0 text-xs text-stone-500 dark:text-stone-400">
            <button
              type="button"
              onClick={() => setTab('gallery')}
              className="min-h-[36px] inline-flex items-center hover:text-stone-900 dark:hover:text-stone-100 transition-colors font-mono tabular-nums whitespace-nowrap shrink-0 cursor-pointer"
            >
              {pack.toolbar.variationCounter} {String(currentVariation.number).padStart(2, '0')} / 24
            </button>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <button
              type="button"
              disabled={pdfProgress !== null}
              onClick={() => handleExportPdf(true)}
              className="min-h-[36px] inline-flex items-center gap-1.5 font-semibold text-stone-900 dark:text-stone-100 hover:text-amber-800 dark:hover:text-amber-400 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              {pdfProgress
                ? `${pack.toolbar.generatingPdf} (${pdfProgress.current}/${pdfProgress.total})…`
                : pack.toolbar.downloadPdf}
            </button>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <button
              type="button"
              onClick={handleDownloadStandaloneHtml}
              className="min-h-[36px] inline-flex items-center gap-1.5 font-medium text-amber-800 dark:text-amber-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileCode2 className="w-3.5 h-3.5" />
              {pack.toolbar.downloadHtml}
            </button>
          </div>
        </section>

        {/* Inline feedback banner for JSON import/export & global reset */}
        {presetNotice && (
          <div
            role="status"
            className={`rounded-xl px-4 py-3 text-sm border flex items-center justify-between gap-3 ${
              presetNotice.kind === 'ok'
                ? 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-900 dark:text-emerald-200'
                : 'bg-rose-50/90 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 text-rose-900 dark:text-rose-200'
            }`}
          >
            <span>{presetNotice.text}</span>
            <button
              type="button"
              onClick={() => setPresetNotice(null)}
              className="text-xs font-semibold underline cursor-pointer shrink-0"
            >
              OK
            </button>
          </div>
        )}

        {/* Prayer Version Switcher (Rosary vs Chaplet of Divine Mercy) + 5 Rosary Parts Selector Strip */}
        {(tab === 'diagram' || tab === 'editor') && (
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 min-w-0">
              {/* Prayer Texts Switcher: Rosary <-> Chaplet of Divine Mercy */}
              <div
                role="group"
                aria-label={pack.prayerModes.label}
                className="inline-flex items-center gap-1 p-1 rounded-xl bg-stone-200/80 dark:bg-stone-800/90 shrink-0 self-start"
              >
                {PRAYER_MODE_ORDER.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setPrayerMode(mode);
                      setShowClosingPrayer(false);
                      setInvocationTaps(0);
                    }}
                    className={`min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      prayerMode === mode
                        ? 'bg-stone-900 text-stone-50 dark:bg-amber-500 dark:text-stone-950 shadow-xs'
                        : 'text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-stone-100'
                    }`}
                  >
                    {pack.prayerModes[mode]}
                  </button>
                ))}
              </div>

              {prayerMode === 'rosary' ? (
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0">
                  {PART_ORDER.map((partId) => {
                    const active = activePart === partId;
                    const doneToday = todayCompletedParts.includes(partId);
                    return (
                      <button
                        key={partId}
                        type="button"
                        onClick={() => {
                          setActivePart(partId);
                          setShowClosingPrayer(false);
                          setActiveIndex(0);
                          setActiveDecadeNum(1);
                          if (partId === 'silence') {
                            setSilenceStep(0);
                          }
                        }}
                        className={`inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-stone-900 text-stone-50 border-stone-900 dark:bg-amber-500 dark:text-stone-950 dark:border-amber-500'
                            : 'bg-white/80 dark:bg-stone-900/70 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600'
                        }`}
                      >
                        {doneToday && <Check className="w-3.5 h-3.5" />}
                        {pack.parts[partId].short}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 truncate">
                  {pack.chaplet.subtitle}
                </p>
              )}
            </div>

            <div className="text-xs text-stone-500 dark:text-stone-400 shrink-0">
              <span>
                {pack.novena.dayLabel} {novena.currentDay} {pack.novena.ofDays}
              </span>
              <span aria-hidden="true" className="mx-1.5">
                ·
              </span>
              <span className="font-medium text-amber-800 dark:text-amber-400">
                {isPetitionPhase
                  ? pack.novena.petitionPhase
                  : pack.novena.thanksgivingPhase}
              </span>
            </div>
          </div>
        )}

        {/* TAB 1 & TAB 2: Interactive Diagram + Prayer Guide OR Visual Editor */}
        {(tab === 'diagram' || tab === 'editor') && (
          <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Stage: Interactive SVG Rosary Diagram (4 layouts + 3 visual modes, including Silence part) */}
                <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 sm:p-7 space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200/80 dark:border-stone-800 pb-4">
                    <div>
                      <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-stone-100">
                        {pack.layouts[layout].title}
                      </h1>
                      <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
                        {pack.layouts[layout].subtitle}
                      </p>
                    </div>

                    {/* Visual version switcher: Default / Proposed / Personal + Mystery 1..5 selector */}
                    <div className="flex flex-wrap items-center gap-2">
                      <VisualModeSwitcher
                        language={language}
                        mode={visualPresetMode}
                        onChangeMode={handleChangeVisualPresetMode}
                        colorModel={colorModel}
                        onChangeColorModel={handleChangeColorModel}
                      />

                      {layout !== 'circle-full' && (
                        <div className="flex items-center gap-1 p-1 rounded-lg bg-stone-100 dark:bg-stone-800">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() => {
                                setShowClosingPrayer(false);
                                if (isSilenceRosary) {
                                  setSilenceStep(5 + (n - 1) * 11);
                                } else {
                                  setActiveDecadeNum(n);
                                }
                              }}
                              aria-label={`${pack.controls.decadeOfFive} ${n}`}
                              className={`w-8 h-8 rounded-md font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                                effectiveActiveDecadeNum === n
                                  ? 'bg-stone-900 text-white dark:bg-amber-500 dark:text-stone-950'
                                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                              }`}
                            >
                              {n}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Interactive SVG Canvas */}
                  <div className="py-2 sm:py-4">
                    <RosaryDiagram
                      layout={layout}
                      language={language}
                      theme={theme}
                      colors={colors}
                      labels={labels}
                      descriptions={descriptions}
                      activeIndex={safeActiveIndex}
                      activeDecadeNumber={effectiveActiveDecadeNum}
                      onSelectBead={handleSelectBead}
                      svgRef={svgRef}
                      centerTitle={
                        isSilenceRosary
                          ? layout === 'circle-full'
                            ? pack.parts.silence.short
                            : `${pack.controls.decadeOfFive} ${effectiveActiveDecadeNum} / 5`
                          : prayerMode === 'chaplet'
                          ? layout === 'circle-full'
                            ? pack.prayerModes.chaplet
                            : `${effectiveActiveDecadeNum} / 5`
                          : layout === 'circle-full'
                          ? pack.parts[nonSilencePart].short
                          : `${pack.controls.decadeOfFive} ${effectiveActiveDecadeNum} / 5`
                      }
                      centerSubtitle={
                        isSilenceRosary
                          ? silenceStep === 0
                            ? language === 'pl'
                              ? 'Krzyż · 3 min (3 lata)'
                              : language === 'la'
                              ? 'Crux · III min'
                              : 'Cross · 3 min (3 yrs)'
                            : silenceStep === SILENCE_JUNCTION_STEP
                            ? language === 'pl'
                              ? 'Łącznik · 60/60 · 30 s'
                              : language === 'la'
                              ? 'Coniunctio · 60/60 · 30 s'
                              : 'Junction · 60/60 · 30 s'
                            : language === 'pl'
                            ? `Paciorek ${silenceStep}/60 · 30 s`
                            : language === 'la'
                            ? `Granum ${silenceStep}/60 · 30 s`
                            : `Bead ${silenceStep}/60 · 30 s`
                          : selectedCustomDesc?.title?.trim() ||
                            (prayerMode === 'chaplet'
                              ? pack.chaplet.beadKinds[selectedNode.kind]
                              : pack.beadKinds[selectedNode.kind])
                      }
                    />
                  </div>

                  {/* Stepping Controls + Custom Letter Code Legend */}
                  <div className="space-y-4 pt-4 border-t border-stone-200/80 dark:border-stone-800">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="grid grid-cols-2 sm:flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={handleStepPrev}
                          className="inline-flex items-center justify-center gap-1.5 min-h-[48px] sm:min-h-[40px] px-3.5 py-2.5 sm:py-2 rounded-xl sm:rounded-lg text-xs font-medium border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          {pack.controls.prevBead}
                        </button>
                        <button
                          type="button"
                          onClick={handleStepNext}
                          className="inline-flex items-center justify-center gap-1.5 min-h-[48px] sm:min-h-[40px] px-4 py-2.5 sm:py-2 rounded-xl sm:rounded-lg text-xs font-semibold bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {pack.controls.nextBead}
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setActiveIndex(0);
                          setActiveDecadeNum(1);
                          setSilenceStep(0);
                          setShowClosingPrayer(false);
                        }}
                        className="inline-flex items-center justify-center sm:justify-start gap-1.5 min-h-[40px] text-xs font-medium text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        {pack.controls.resetDecade}
                      </button>
                    </div>

                    <VariantLegend
                      layout={layout}
                      language={language}
                      theme={theme}
                      prayerMode={prayerMode}
                      colors={colors}
                      labels={labels}
                      onSelectKind={(kind) => {
                        const match = geometry.nodes.find((n) => n.kind === kind);
                        if (match) {
                          handleSelectBead(match);
                        }
                      }}
                    />
                  </div>
                </div>

                {/* Right Column: Illustrated Prayer Deck OR Visual Bead Editor */}
                <div className="lg:col-span-5 space-y-6">
                  {tab === 'editor' ? (
                    <div className="rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 sm:p-6">
                      <div className="mb-6">
                        <h2 className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100">
                          {pack.editor.title}
                        </h2>
                        <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
                          {pack.editor.subtitle}
                        </p>
                      </div>
                      <VisualEditorPanel
                        variationNumber={currentVariation.number}
                        language={language}
                        layout={layout}
                        theme={theme}
                        visualPresetMode={visualPresetMode}
                        onChangeVisualPresetMode={handleChangeVisualPresetMode}
                        colorModel={colorModel}
                        onChangeColorModel={handleChangeColorModel}
                        colors={colors}
                        labels={labels}
                        descriptions={descriptions}
                        defaultSelectedTitle={prayerContent.title}
                        selectedNode={selectedNode}
                        totalNodes={geometry.nodes.length}
                        pdfProgress={pdfProgress}
                        onStepPrevBead={handleStepPrev}
                        onStepNextBead={handleStepNext}
                        onChangeColors={handleChangeColors}
                        onChangeSingleBeadColor={handleChangeSingleBeadColor}
                        onResetColors={handleResetColors}
                        onToggleShowLetters={handleToggleShowLetters}
                        onChangeKindLabel={handleChangeKindLabel}
                        onChangeSingleBeadLabel={handleChangeSingleBeadLabel}
                        onToggleSingleBeadHiddenLetter={handleToggleSingleBeadHiddenLetter}
                        onClearSingleBeadLetter={handleClearSingleBeadLetter}
                        onChangeSingleBeadDescription={handleChangeSingleBeadDescription}
                        onClearSingleBeadDescription={handleClearSingleBeadDescription}
                        onResetAllLabels={handleResetAllLabels}
                        onResetCurrentVariation={handleResetCurrentVariation}
                        hasProposedForCurrentVariant={Boolean(
                          activeProposal?.variationsConfig[currentVariation.id]
                        )}
                        onRestoreProposedCurrentVariant={() =>
                          handleRestoreProposedForVariation(currentVariation.id)
                        }
                        onResetAllVariations={handleResetAllVariations}
                        onExportPresetJson={handleExportPresetJson}
                        onImportPresetJsonFile={handleImportPresetJsonFile}
                        onExportPdf={() => handleExportPdf(true)}
                        onExportSvg={handleExportSvg}
                        onDownloadStandaloneHtml={handleDownloadStandaloneHtml}
                      />
                    </div>
                  ) : (
                    <div className="rounded-2xl overflow-hidden bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                      {/* Bespoke Sacred Artwork Banner with Measured Contrast Scrim */}
                      {(() => {
                        const bannerPart: RosaryPartId =
                          prayerMode === 'chaplet'
                            ? 'sorrowful'
                            : isSilenceRosary
                            ? 'silence'
                            : nonSilencePart;
                        const bannerLabel =
                          prayerMode === 'chaplet'
                            ? pack.chaplet.name
                            : isSilenceRosary
                            ? pack.parts.silence.name
                            : pack.parts[nonSilencePart].name;
                        const silenceMysteryNum = getMysteryNumberForSilenceStep(silenceStep);
                        return (
                          <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-200 dark:bg-stone-800">
                            {!artworkError[bannerPart] ? (
                              <img
                                src={PART_ARTWORK[bannerPart]}
                                alt={bannerLabel}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setArtworkError((prev) => ({
                                    ...prev,
                                    [bannerPart]: true,
                                  }))
                                }
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-stone-200 to-stone-300 dark:from-stone-800 dark:to-stone-900 flex items-center justify-center p-6">
                                <span className="font-serif text-2xl text-stone-700 dark:text-stone-200">
                                  {bannerLabel}
                                </span>
                              </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent flex flex-col justify-end p-5">
                              {isSilenceRosary ? (
                                <>
                                  <div className="flex items-center justify-between gap-2 text-xs text-stone-200/90">
                                    <span>
                                      {bannerLabel} · {silenceMysteryNum ? `${silenceMysteryNum} / 5` : (language === 'pl' ? 'Wprowadzenie' : 'Intro')}
                                    </span>
                                    <span className="font-mono">33:00 (3 + 30)</span>
                                  </div>
                                  <h2 className="font-serif text-2xl font-semibold text-white mt-1 leading-snug">
                                    {silenceStep === SILENCE_JUNCTION_STEP
                                      ? language === 'pl'
                                        ? 'Łącznik · Duży paciorek'
                                        : language === 'la'
                                        ? 'Coniunctio · Granum Magnum'
                                        : 'Junction · Large Bead'
                                      : silenceMysteryNum
                                      ? language === 'pl'
                                        ? `Tajemnica ${silenceMysteryNum}`
                                        : language === 'la'
                                        ? `Mysterium ${silenceMysteryNum}`
                                        : `Mystery ${silenceMysteryNum}`
                                      : language === 'pl'
                                      ? 'Krzyż · 3 lata działalności'
                                      : language === 'la'
                                      ? 'Crux · III Anni Ministerii'
                                      : 'Cross · 3 Years of Ministry'}
                                  </h2>
                                </>
                              ) : (
                                <>
                                  <div className="flex items-center justify-between gap-2 text-xs text-stone-200/90">
                                    <span>
                                      {bannerLabel} · {currentMystery.number} / 5
                                    </span>
                                    <span className="font-mono">{currentMystery.scripture}</span>
                                  </div>
                                  <h2 className="font-serif text-2xl font-semibold text-white mt-1 leading-snug">
                                    {currentMystery.number}. {currentMystery.title}
                                  </h2>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })()}

                      {/* Active Bead Prayer OR Silence 60-bead Contemplation Panel OR Closing Prayer */}
                      <div className="p-6 space-y-5">
                        <div className="flex items-center justify-between gap-3 border-b border-stone-200 dark:border-stone-800 pb-3">
                          <span className="text-xs font-medium text-stone-500 dark:text-stone-400">
                            {showClosingPrayer
                              ? prayerMode === 'chaplet'
                                ? pack.chaplet.name
                                : `${pack.novena.dayLabel} ${novena.currentDay} ${pack.novena.ofDays}`
                              : isSilenceRosary
                              ? `${pack.controls.beadProgress} ${silenceStep + 1} / ${SILENCE_TOTAL_STEPS}`
                              : `${pack.controls.beadProgress} ${safeActiveIndex + 1} / ${geometry.nodes.length}`}
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowClosingPrayer((v) => !v)}
                            className="text-xs font-semibold text-amber-800 dark:text-amber-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {showClosingPrayer
                              ? pack.controls.backToBeads
                              : prayerMode === 'chaplet'
                              ? pack.chaplet.titles.closingButton
                              : pack.controls.openClosingPrayer}
                          </button>
                        </div>

                        {isSilenceRosary && !showClosingPrayer ? (
                          <SilenceTimer
                            language={language}
                            novenaDay={novena.currentDay}
                            isCompletedToday={todayCompletedParts.includes('silence')}
                            onMarkSilenceDone={() => markPartCompletedToday('silence')}
                            relaxingMusicEnabled={relaxingMusicEnabled}
                            onToggleRelaxingMusic={handleToggleRelaxingMusic}
                            currentStep={silenceStep}
                            onStepChange={setSilenceStep}
                            autoStartToken={silenceAutoStartToken}
                            isPlayAllActive={playAllActive}
                            onStartPlayAll={handleStartPlayAll}
                            onSilenceCompleted={() => {
                              if (playAllActive) {
                                advanceToNextPartInPlayAll();
                              }
                            }}
                            onSkipToNextPart={() => advanceToNextPartInPlayAll()}
                            onStopPlayAll={handleStopPlayAll}
                          />
                        ) : (
                        <>
                        {/* Free Online/Offline AI TTS Narrator (Zero API key) */}
                        <PrayerAudioPlayer
                          language={language}
                          stepKey={spokenStepKey}
                          spokenText={spokenPrayerText}
                          canAdvance={
                            !showClosingPrayer ||
                            (playAllActive &&
                              prayerMode === 'rosary' &&
                              PART_ORDER.indexOf(activePart) < PART_ORDER.length - 1)
                          }
                          onAdvanceNext={handleStepNext}
                          isRosaryMode={prayerMode === 'rosary'}
                          playAllActive={playAllActive}
                          autoStartToken={playAllActive ? playAllAutoStartToken : 0}
                          onStartPlayAll={handleStartPlayAll}
                          onStopPlayAll={handleStopPlayAll}
                          relaxingMusicEnabled={relaxingMusicEnabled}
                          onToggleRelaxingMusic={handleToggleRelaxingMusic}
                        />

                        {showClosingPrayer ? (
                          prayerMode === 'chaplet' ? (
                            <div className="space-y-4">
                              <div>
                                <p className="text-xs font-medium text-amber-800 dark:text-amber-400">
                                  {pack.chaplet.titles.tripleHolyGod}
                                </p>
                                <h3 className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100 mt-1">
                                  {pack.chaplet.titles.closingTitle}
                                </h3>
                              </div>

                              <div className="space-y-3 text-sm leading-relaxed text-stone-800 dark:text-stone-200">
                                <p className="font-serif text-lg leading-relaxed text-stone-900 dark:text-stone-100">
                                  3× „{pack.chaplet.texts.holyGod}”
                                </p>
                                <p className="text-stone-600 dark:text-stone-400">
                                  {pack.chaplet.texts.closingOptional}
                                </p>
                              </div>

                              <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-2.5">
                                <p className="font-serif italic text-lg text-stone-900 dark:text-stone-100">
                                  3× „{pack.chaplet.texts.jesusITrust}”
                                </p>
                                <div className="flex flex-wrap items-center gap-2.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setInvocationTaps((c) => (c >= 3 ? 0 : c + 1))
                                    }
                                    className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
                                  >
                                    {pack.controls.invocationTap} ({invocationTaps}/3)
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveIndex(0);
                                      setActiveDecadeNum(1);
                                      setShowClosingPrayer(false);
                                      setInvocationTaps(0);
                                    }}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400 transition-colors cursor-pointer"
                                  >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    {pack.controls.resetDecade}
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : isPlayAllIntermediateClosing ? (
                            <div className="space-y-4">
                              <div>
                                <p className="text-xs font-medium text-amber-800 dark:text-amber-400">
                                  {language === 'pl'
                                    ? 'Zakończenie części · Przejście do kolejnej części Nowenny'
                                    : 'Part Conclusion · Advancing to Next Part'}
                                </p>
                                <h3 className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100 mt-1">
                                  {pack.prayerTitles.gloryBe} · {pack.prayerTitles.fatima}
                                </h3>
                              </div>
                              <div className="space-y-2.5 text-sm leading-relaxed text-stone-800 dark:text-stone-200">
                                <p>{pack.prayerTexts.gloryBe}</p>
                                <p>{pack.prayerTexts.fatima}</p>
                                <p className="text-xs italic text-stone-500 dark:text-stone-400 pt-1">
                                  {language === 'pl'
                                    ? 'Modlitwa „Pod Twoją Obronę” oraz modlitwa prośby/dziękczynna zostaną odmówione po ukończeniu wszystkich 5 części.'
                                    : 'The closing prayers (Sub Tuum & Novena Petition/Thanksgiving) will be recited after all 5 parts.'}
                                </p>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-4">
                              <div>
                                <p className="text-xs font-medium text-amber-800 dark:text-amber-400">
                                  {isPetitionPhase
                                    ? pack.novena.petitionRange
                                    : pack.novena.thanksgivingRange}
                                </p>
                                <h3 className="font-serif text-2xl font-semibold text-stone-900 dark:text-stone-100 mt-1">
                                  {pompeianTitle}
                                </h3>
                              </div>

                              <div className="space-y-3 text-sm leading-relaxed text-stone-800 dark:text-stone-200">
                                <p className="text-stone-600 dark:text-stone-400">
                                  {pack.prayerTexts.subTuum}
                                </p>
                                <p className="font-serif text-lg leading-relaxed text-stone-900 dark:text-stone-100">
                                  {pompeianText}
                                </p>
                              </div>

                              <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-2.5">
                                <p className="font-serif italic text-lg text-stone-900 dark:text-stone-100">
                                  3× „{pack.prayerTexts.tripleInvocationText}”
                                </p>
                                <div className="flex flex-wrap items-center gap-2.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setInvocationTaps((c) => (c >= 3 ? 0 : c + 1))
                                    }
                                    className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
                                  >
                                    {pack.controls.invocationTap} ({invocationTaps}/3)
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => markPartCompletedToday(activePart)}
                                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                      isCurrentPartDoneToday
                                        ? 'bg-emerald-800 text-white dark:bg-emerald-500 dark:text-stone-950'
                                        : 'bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400'
                                    }`}
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    {isCurrentPartDoneToday
                                      ? pack.controls.partDone
                                      : pack.controls.markPartDone}
                                  </button>
                                </div>
                              </div>
                            </div>
                          )
                        ) : (
                          <div className="space-y-4">
                            <div className="space-y-1">
                              <p className="text-xs text-stone-500 dark:text-stone-400">
                                {pack.controls.fruitLabel}:{' '}
                                <span className="text-stone-800 dark:text-stone-200 font-medium">
                                  {currentMystery.fruit}
                                </span>
                              </p>
                              <p className="text-sm italic font-serif text-stone-700 dark:text-stone-300">
                                {currentMystery.reflection}
                              </p>
                            </div>

                            <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-2.5">
                              <h3 className="font-serif text-xl font-semibold text-stone-900 dark:text-stone-100">
                                {displayPrayerTitle}
                              </h3>
                              {!selectedCustomDesc?.text?.trim() && prayerContent.lead && (
                                <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed whitespace-pre-line">
                                  {prayerContent.lead}
                                </p>
                              )}
                              <p className="text-sm sm:text-[15px] leading-relaxed text-stone-800 dark:text-stone-200 whitespace-pre-line">
                                {displayPrayerBody}
                              </p>
                            </div>

                            <div className="pt-3 border-t border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-2">
                              {prayerMode === 'rosary' ? (
                                <button
                                  type="button"
                                  onClick={() => markPartCompletedToday(activePart)}
                                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                    isCurrentPartDoneToday
                                      ? 'border-emerald-700/40 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                                      : 'border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
                                  }`}
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  {isCurrentPartDoneToday
                                    ? pack.controls.partDone
                                    : pack.controls.markPartDone}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setPrayerMode('rosary')}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
                                >
                                  {pack.prayerModes.rosary}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setTab('editor')}
                                className="text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors cursor-pointer"
                              >
                                {pack.nav.editor} →
                              </button>
                            </div>
                          </div>
                        )}
                        </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

            {/* Main Page Handcrafted Beaded Rosary Order & Contact Section */}
            <section
              aria-label={pack.order.title}
              className="rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="space-y-1.5 max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                  {pack.order.eyebrow}
                </p>
                <h2 className="font-serif text-xl sm:text-2xl font-semibold text-stone-900 dark:text-stone-100">
                  {pack.order.title}
                </h2>
                <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                  {pack.order.description}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <a
                  href="tel:+48502115374"
                  className="inline-flex items-center gap-3 min-h-[48px] px-4 py-2.5 rounded-xl bg-stone-900 text-stone-50 hover:bg-stone-800 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400 transition-colors"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span className="flex flex-col leading-tight">
                    <span className="text-[11px] opacity-80">{pack.order.phoneLabel}</span>
                    <span className="font-mono text-sm font-semibold tabular-nums whitespace-nowrap">
                      +48 502 115 374
                    </span>
                  </span>
                </a>

                <a
                  href={`mailto:deejaykey365@gmail.com?subject=${encodeURIComponent(
                    `${pack.order.emailSubject} (#${String(currentVariation.number).padStart(
                      2,
                      '0'
                    )} · ${pack.layouts[layout].short})`
                  )}`}
                  className="inline-flex items-center gap-3 min-h-[48px] px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-950/60 text-stone-900 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                >
                  <Mail className="w-4 h-4 text-amber-800 dark:text-amber-400 shrink-0" />
                  <span className="flex flex-col leading-tight">
                    <span className="text-[11px] text-stone-500 dark:text-stone-400">
                      {pack.order.emailLabel}
                    </span>
                    <span className="font-mono text-sm font-semibold whitespace-nowrap">
                      deejaykey365@gmail.com
                    </span>
                  </span>
                </a>
              </div>
            </section>
          </>
        )}

        {/* TAB 3: All 24 Variations Instant Preview Gallery */}
        {tab === 'gallery' && (
          <VariationsGallery
            activeLayout={layout}
            activeLanguage={language}
            activeTheme={theme}
            prayerMode={prayerMode}
            visualPresetMode={visualPresetMode}
            onChangeVisualPresetMode={handleChangeVisualPresetMode}
            colorModel={colorModel}
            onChangeColorModel={handleChangeColorModel}
            variationsConfig={variationsConfig}
            activeProposal={activeProposal}
            pdfProgress={pdfProgress}
            exportingSinglePdfId={exportingSinglePdfId}
            onSelectVariation={handleSelectVariation}
            onResetSingleVariation={handleResetSingleVariation}
            onRestoreProposedForVariation={handleRestoreProposedForVariation}
            onRestoreProposedAll={handleRestoreProposedForAllVariations}
            onExportPdf={(usePerVariant) => handleExportPdf(usePerVariant)}
            onExportSinglePdf={(variation, usePerVariant) =>
              handleExportSinglePdf(variation, usePerVariant)
            }
            onDownloadAllHtml={handleDownloadStandaloneHtml}
            onDownloadSingleHtml={(variation, usePerVariant) =>
              handleDownloadSingleVariationHtml(variation, usePerVariant)
            }
            onExportAllJson={() => handleExportPresetJson('all')}
            onImportJsonFile={handleImportPresetJsonFile}
            onResetAllVariations={handleResetAllVariations}
          />
        )}

        {/* TAB 4: 54-Day Pompeian Novena Tracker */}
        {tab === 'novena' && (
          <NovenaTracker
            language={language}
            novena={novena}
            onUpdateNovena={setNovena}
            onOpenPartForPrayer={(partId) => {
              setActivePart(partId);
              setShowClosingPrayer(false);
              setActiveIndex(0);
              setActiveDecadeNum(1);
              setTab('diagram');
            }}
          />
        )}
      </main>

      {/* Quiet Editorial Footer (extra bottom margin on mobile to clear fixed thumb tab bar) */}
      <footer className="border-t border-stone-200/80 dark:border-stone-800 mt-10 mb-20 md:mb-0">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-stone-500 dark:text-stone-400">
          <span>
            Rosarium · {pack.layouts[layout].short} · {pack.langName} ·{' '}
            {pack.themes[theme].short}
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              disabled={pdfProgress !== null}
              onClick={() => handleExportPdf(true)}
              className="hover:text-stone-900 dark:hover:text-stone-100 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {pdfProgress
                ? `${pack.toolbar.generatingPdf} (${pdfProgress.current}/${pdfProgress.total})…`
                : pack.toolbar.downloadPdf}
            </button>
            <button
              type="button"
              onClick={handleExportSvg}
              className="hover:text-stone-900 dark:hover:text-stone-100 transition-colors cursor-pointer"
            >
              {pack.toolbar.downloadSvg}
            </button>
            <button
              type="button"
              onClick={handleDownloadStandaloneHtml}
              className="hover:text-stone-900 dark:hover:text-stone-100 transition-colors cursor-pointer"
            >
              {pack.toolbar.downloadHtml}
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile-First Fixed Bottom Thumb Tab Bar (strictly < 10% mobile viewport height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-stone-200/90 dark:border-stone-800 bg-[#F7F4EE]/95 dark:bg-[#101217]/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-4 h-15 items-center">
          {(
            [
              ['diagram', pack.nav.diagram, CircleDot],
              ['editor', pack.nav.editor, Palette],
              ['gallery', pack.nav.gallery, LayoutGrid],
              ['novena', pack.nav.novena, CalendarDays],
            ] as const
          ).map(([key, label, Icon]) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`flex flex-col items-center justify-center min-h-[48px] px-0.5 transition-colors cursor-pointer ${
                  active
                    ? 'text-amber-800 dark:text-amber-400 font-semibold'
                    : 'text-stone-500 dark:text-stone-400 font-medium'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.75} />
                <span className="text-[10px] leading-tight mt-1 truncate max-w-full">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Hidden file picker for loading a proposed visualization JSON on demand */}
      <input
        ref={proposedFileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            handleLoadProposalJsonFile(file);
          }
          e.target.value = '';
        }}
      />
    </div>
  );
}
