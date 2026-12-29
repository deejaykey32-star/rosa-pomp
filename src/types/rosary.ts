export type RosaryLayoutType =
  | 'linear-decade'
  | 'circle-decade'
  | 'circle-full'
  | 'cross-ten';

export type RosaryLanguage = 'pl' | 'en' | 'la';

export type RosaryColorTheme = 'alabaster' | 'nocturnal';

export type RosaryPartId = 'joyful' | 'silence' | 'luminous' | 'sorrowful' | 'glorious';

export type PrayerMode = 'rosary' | 'chaplet';

export type VisualPresetMode = 'default' | 'proposed' | 'personal';

export type RosaryColorModel = 'rgba' | 'cmyk';

export type BeadKind =
  | 'cross'
  | 'large-intro'
  | 'small-intro'
  | 'large-mystery'
  | 'small-decade';

export type PrayerStepType =
  | 'creed'
  | 'our-father-intro'
  | 'hail-mary-intro'
  | 'mystery-our-father'
  | 'hail-mary-decade';

export interface BeadNode {
  id: string;
  index: number;
  kind: BeadKind;
  x: number;
  y: number;
  r: number;
  decadeIndex?: number; // 0..4 for mystery decades
  beadInDecade?: number; // 1..10
  introBeadNumber?: number; // 1..3 for intro Hail Marys
  prayerType: PrayerStepType;
}

export interface BeadColors {
  cross: string;
  large: string;
  small: string;
  cord: string;
  byBeadId?: Record<string, string>; // hex color or 'transparent'
}

export interface CustomLabels {
  byKind: Record<BeadKind, string>;
  byBeadId: Record<string, string>;
  showLetters?: boolean; // defaults to true
  hiddenBeadIds?: Record<string, boolean>;
}

export interface BeadDescriptionOverride {
  title?: string;
  text?: string;
}

export interface VariationConfig {
  colors: BeadColors;
  labels: CustomLabels;
  descriptions: Record<string, BeadDescriptionOverride>;
}

export interface RosaryPresetFile {
  format: 'rosarium-visualizations';
  schemaVersion: 1;
  exportedAt: string;
  name: string;
  description?: string;
  scope: 'single' | 'all';
  activeVariationId: string;
  layout: RosaryLayoutType;
  language: RosaryLanguage;
  theme: RosaryColorTheme;
  variationsConfig: Record<string, VariationConfig>;
}

export interface RosaryVariation {
  id: string;
  number: number; // 1..24
  layout: RosaryLayoutType;
  language: RosaryLanguage;
  theme: RosaryColorTheme;
}

export interface MysteryItem {
  number: number; // 1..5
  title: string;
  fruit: string;
  scripture: string;
  reflection: string;
}

export interface NovenaState {
  startDate: string; // YYYY-MM-DD
  currentDay: number; // 1..54
  intention: string;
  completedPartsByDay: Record<number, RosaryPartId[]>;
  completedDays: number[];
}

export type ActiveTab = 'diagram' | 'editor' | 'gallery' | 'novena';
