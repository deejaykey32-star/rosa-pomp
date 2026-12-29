import {
  BeadColors,
  BeadNode,
  CustomLabels,
  RosaryColorModel,
  RosaryLayoutType,
  VariationConfig,
} from '../types/rosary';

export interface DiagramGeometry {
  viewBox: string;
  width: number;
  height: number;
  nodes: BeadNode[];
  cordPath: string;
  isVerticalLinear?: boolean;
  center?: { x: number; y: number; r: number };
  romanMarkers?: Array<{ label: string; x: number; y: number; decadeIndex: number }>;
}

export interface GeometryOptions {
  verticalLinear?: boolean;
}

export function isTransparentColor(value?: string): boolean {
  return (value ?? '').trim().toLowerCase() === 'transparent';
}

const RGBA_TO_CMYK_MAP: Record<string, string> = {
  '#FF0000': '#FF00FF', // red -> magenta
  '#00FF00': '#FFFF00', // green -> yellow
  '#0000FF': '#00FFFF', // blue -> cyan
  '#00FFFF': '#0000FF', // cyan -> blue
  '#FFFF00': '#00FF00', // yellow -> green
  '#FF00FF': '#FF0000', // magenta -> red
};

/**
 * Applies the selected color model (RGBA vs CMYK) to all non-intro beads.
 * Intro beads (intro-large, intro-small-1..3) and the cross are intentionally left unchanged.
 */
export function applyColorModelToColors(
  colors: BeadColors,
  colorModel: RosaryColorModel
): BeadColors {
  if (colorModel !== 'cmyk' || !colors.byBeadId) {
    return colors;
  }
  const nextByBeadId: Record<string, string> = {};
  for (const [beadId, rawValue] of Object.entries(colors.byBeadId)) {
    if (beadId.startsWith('intro-') || beadId === 'cross') {
      nextByBeadId[beadId] = rawValue;
      continue;
    }
    const upper = (rawValue ?? '').trim().toUpperCase();
    nextByBeadId[beadId] = RGBA_TO_CMYK_MAP[upper] ?? rawValue;
  }
  return {
    ...colors,
    byBeadId: nextByBeadId,
  };
}

export function applyColorModelToVariationConfig(
  config: VariationConfig,
  colorModel: RosaryColorModel
): VariationConfig {
  if (colorModel !== 'cmyk') return config;
  return {
    ...config,
    colors: applyColorModelToColors(config.colors, colorModel),
  };
}

export function resolveBeadFill(node: BeadNode, colors: BeadColors): string {
  const override = colors.byBeadId?.[node.id];
  if (override && override.trim().length > 0) {
    return override.trim();
  }
  if (node.kind === 'cross') return colors.cross;
  if (node.kind === 'large-intro' || node.kind === 'large-mystery') return colors.large;
  return colors.small;
}

/**
 * Computes WCAG-compliant foreground ink color (#171412 or #FAF8F5)
 * for crisp letter legibility on any user-chosen bead or cross color (including transparent).
 */
export function getReadableInk(hexColor: string, isDarkCanvas = false): string {
  if (isTransparentColor(hexColor)) {
    return isDarkCanvas ? '#F2EDE4' : '#1C1917';
  }
  const clean = hexColor.replace('#', '').trim();
  if (clean.length !== 6 && clean.length !== 3) return '#FFFFFF';
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;

  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  const lum = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return lum > 0.36 ? '#171412' : '#FAF8F5';
}

export function sliceBeadLabel(value: string, maxChars = 2): string {
  return Array.from((value ?? '').trim()).slice(0, maxChars).join('');
}

export function resolveBeadLabel(node: BeadNode, labels: CustomLabels): string {
  if (labels.showLetters === false) return '';
  if (labels.hiddenBeadIds?.[node.id]) return '';

  if (Object.prototype.hasOwnProperty.call(labels.byBeadId, node.id)) {
    return sliceBeadLabel(labels.byBeadId[node.id] ?? '');
  }
  const byKind = labels.byKind[node.kind];
  return sliceBeadLabel(byKind ?? '');
}

/**
 * Generates exact SVG geometry for all three Rosary layout types:
 * 1. linear-decade: Cross + Intro (1 large, 3 small) + 1 Decade (1 large, 10 small) on a straight line
 *    (horizontal on desktop, optional vertical straight line for thumb-friendly mobile smartphones)
 * 2. circle-decade: Cross + Intro (1 large, 3 small) in a straight vertical line at the bottom,
 *    joining smoothly into 1 Decade (1 large mystery bead + 10 small beads) arranged in a circle
 * 3. circle-full: Cross + Intro + 5 Decades with large beads between decades arranged in a full circle (60 elements)
 */
export function buildRosaryGeometry(
  layout: RosaryLayoutType,
  options?: GeometryOptions
): DiagramGeometry {
  if (layout === 'linear-decade') {
    if (options?.verticalLinear) {
      const width = 260;
      const height = 880;
      const cx = 112;
      const nodes: BeadNode[] = [];
      let idx = 0;

      // Cross at top
      nodes.push({
        id: 'cross',
        index: idx++,
        kind: 'cross',
        x: cx,
        y: 52,
        r: 23,
        prayerType: 'creed',
      });

      // Intro: 1 Large
      nodes.push({
        id: 'intro-large',
        index: idx++,
        kind: 'large-intro',
        x: cx,
        y: 132,
        r: 19,
        prayerType: 'our-father-intro',
      });

      // Intro: 3 Small
      const introSmallY = [182, 224, 266];
      introSmallY.forEach((y, i) => {
        nodes.push({
          id: `intro-small-${i + 1}`,
          index: idx++,
          kind: 'small-intro',
          x: cx,
          y,
          r: 15.5,
          introBeadNumber: i + 1,
          prayerType: 'hail-mary-intro',
        });
      });

      // Decade Large (Mystery + Our Father)
      nodes.push({
        id: 'dec-1-large',
        index: idx++,
        kind: 'large-mystery',
        x: cx,
        y: 332,
        r: 20,
        decadeIndex: 0,
        prayerType: 'mystery-our-father',
      });

      // Decade 10 Small beads
      const startY = 392;
      const stepY = 50;
      for (let i = 1; i <= 10; i++) {
        nodes.push({
          id: `dec-1-small-${i}`,
          index: idx++,
          kind: 'small-decade',
          x: cx,
          y: startY + (i - 1) * stepY,
          r: 16.5,
          decadeIndex: 0,
          beadInDecade: i,
          prayerType: 'hail-mary-decade',
        });
      }

      const cordPath = `M ${cx} 52 L ${cx} ${startY + 9 * stepY}`;
      return {
        viewBox: `0 0 ${width} ${height}`,
        width,
        height,
        nodes,
        cordPath,
        isVerticalLinear: true,
      };
    }

    const width = 1040;
    const height = 220;
    const cy = 108;
    const nodes: BeadNode[] = [];
    let idx = 0;

    // Cross
    nodes.push({
      id: 'cross',
      index: idx++,
      kind: 'cross',
      x: 72,
      y: cy,
      r: 26,
      prayerType: 'creed',
    });

    // Intro: 1 Large
    nodes.push({
      id: 'intro-large',
      index: idx++,
      kind: 'large-intro',
      x: 158,
      y: cy,
      r: 20,
      prayerType: 'our-father-intro',
    });

    // Intro: 3 Small
    const introSmallX = [214, 258, 302];
    introSmallX.forEach((x, i) => {
      nodes.push({
        id: `intro-small-${i + 1}`,
        index: idx++,
        kind: 'small-intro',
        x,
        y: cy,
        r: 15.5,
        introBeadNumber: i + 1,
        prayerType: 'hail-mary-intro',
      });
    });

    // Decade Large (Mystery + Our Father)
    nodes.push({
      id: 'dec-1-large',
      index: idx++,
      kind: 'large-mystery',
      x: 374,
      y: cy,
      r: 21,
      decadeIndex: 0,
      prayerType: 'mystery-our-father',
    });

    // Decade 10 Small beads
    const startX = 442;
    const stepX = 59;
    for (let i = 1; i <= 10; i++) {
      nodes.push({
        id: `dec-1-small-${i}`,
        index: idx++,
        kind: 'small-decade',
        x: startX + (i - 1) * stepX,
        y: cy,
        r: 16.5,
        decadeIndex: 0,
        beadInDecade: i,
        prayerType: 'hail-mary-decade',
      });
    }

    const cordPath = `M 72 ${cy} L ${startX + 9 * stepX} ${cy}`;
    return {
      viewBox: `0 0 ${width} ${height}`,
      width,
      height,
      nodes,
      cordPath,
      isVerticalLinear: false,
    };
  }

  if (layout === 'circle-decade') {
    // Straight vertical stem (Cross + Intro: 1 large, 3 small) leading into 1 Decade arranged in a circle above
    const width = 480;
    const height = 700;
    const cx = 240;
    const circleY = 204;
    const radius = 150;
    const junctionY = circleY + radius; // 354

    const nodes: BeadNode[] = [];
    let idx = 0;

    // 1. Straight vertical stem from Cross upward through Intro beads
    nodes.push({
      id: 'cross',
      index: idx++,
      kind: 'cross',
      x: cx,
      y: 632,
      r: 24,
      prayerType: 'creed',
    });

    nodes.push({
      id: 'intro-large',
      index: idx++,
      kind: 'large-intro',
      x: cx,
      y: 550,
      r: 20,
      prayerType: 'our-father-intro',
    });

    const stemSmallYs = [498, 454, 410];
    stemSmallYs.forEach((y, i) => {
      nodes.push({
        id: `intro-small-${i + 1}`,
        index: idx++,
        kind: 'small-intro',
        x: cx,
        y,
        r: 16,
        introBeadNumber: i + 1,
        prayerType: 'hail-mary-intro',
      });
    });

    // 2. Circular Decade Ring: Large Mystery bead at 6 o'clock junction + 10 Small beads evenly around the circle
    const ringItems: Array<Omit<BeadNode, 'index' | 'x' | 'y'>> = [
      {
        id: 'dec-1-large',
        kind: 'large-mystery',
        r: 21,
        decadeIndex: 0,
        prayerType: 'mystery-our-father',
      },
    ];
    for (let i = 1; i <= 10; i++) {
      ringItems.push({
        id: `dec-1-small-${i}`,
        kind: 'small-decade',
        r: 16.5,
        decadeIndex: 0,
        beadInDecade: i,
        prayerType: 'hail-mary-decade',
      });
    }

    // Balanced angular weights around the ring so the Large Mystery bead at 6 o'clock sits symmetrically
    const weights = ringItems.map((item, i) => {
      if (item.kind === 'large-mystery') return 1.32;
      if (i === ringItems.length - 1) return 1.32;
      return 1.0;
    });
    const totalWeight = weights.reduce((a, b) => a + b, 0);

    let acc = 0;
    ringItems.forEach((item, i) => {
      const angle = Math.PI / 2 + (acc / totalWeight) * Math.PI * 2;
      acc += weights[i];
      nodes.push({
        ...item,
        index: idx++,
        x: cx + Math.cos(angle) * radius,
        y: circleY + Math.sin(angle) * radius,
      });
    });

    // Cord: straight vertical line from cross to junction + full circular ring for the decade
    const cordPath = `M ${cx} 632 L ${cx} ${junctionY} M ${cx + radius} ${circleY} A ${radius} ${radius} 0 1 0 ${cx - radius} ${circleY} A ${radius} ${radius} 0 1 0 ${cx + radius} ${circleY}`;

    return {
      viewBox: `0 0 ${width} ${height}`,
      width,
      height,
      nodes,
      cordPath,
      center: { x: cx, y: circleY, r: radius },
    };
  }

  if (layout === 'cross-ten') {
    // Type 4: Cross + 10 small beads only (11 elements total) — Cross placed directly ON the circular rosary path
    const width = 480;
    const height = 460;
    const cx = 240;
    const circleY = 224;
    const radius = 160;

    const nodes: BeadNode[] = [];
    let idx = 0;

    // Cross directly on the circular cord path at 6 o'clock (angle = Math.PI / 2)
    nodes.push({
      id: 'cross',
      index: idx++,
      kind: 'cross',
      x: cx,
      y: circleY + radius,
      r: 23,
      prayerType: 'creed',
    });

    // 10 small decade beads evenly distributed around the same circle with symmetric clearance flanking the cross
    const crossFlankWeight = 1.45;
    const totalWeight = crossFlankWeight * 2 + 9;

    for (let i = 1; i <= 10; i++) {
      const weightPos = crossFlankWeight + (i - 1);
      const angle = Math.PI / 2 + (weightPos / totalWeight) * Math.PI * 2;
      nodes.push({
        id: `dec-1-small-${i}`,
        index: idx++,
        kind: 'small-decade',
        x: cx + Math.cos(angle) * radius,
        y: circleY + Math.sin(angle) * radius,
        r: 18.5,
        decadeIndex: 0,
        beadInDecade: i,
        prayerType: 'hail-mary-decade',
      });
    }

    // Closed circular cord passing through the cross and all 10 beads
    const cordPath = `M ${cx + radius} ${circleY} A ${radius} ${radius} 0 1 0 ${cx - radius} ${circleY} A ${radius} ${radius} 0 1 0 ${cx + radius} ${circleY}`;

    return {
      viewBox: `0 0 ${width} ${height}`,
      width,
      height,
      nodes,
      cordPath,
      center: { x: cx, y: circleY, r: radius },
    };
  }

  // Type 3: circle-full — Straight vertical linear intro stem (Cross + 1 Large + 3 Small + 1st Mystery Large)
  // leading into a symmetric 54-bead circle (50 small beads + 4 large divider beads between decades)
  const width = 680;
  const height = 920;
  const cx = 340;
  const circleY = 326;
  const radius = 286;
  const junctionY = circleY + radius; // 612

  const nodes: BeadNode[] = [];
  let idx = 0;

  // 1. Straight vertical linear stem (bottom upward to circle junction)
  nodes.push({
    id: 'cross',
    index: idx++,
    kind: 'cross',
    x: cx,
    y: 866,
    r: 21,
    prayerType: 'creed',
  });
  nodes.push({
    id: 'intro-large',
    index: idx++,
    kind: 'large-intro',
    x: cx,
    y: 804,
    r: 15,
    prayerType: 'our-father-intro',
  });
  [762, 728, 694].forEach((y, i) => {
    nodes.push({
      id: `intro-small-${i + 1}`,
      index: idx++,
      kind: 'small-intro',
      x: cx,
      y,
      r: 12,
      introBeadNumber: i + 1,
      prayerType: 'hail-mary-intro',
    });
  });
  // 1st Mystery large bead at top of the linear intro stem (junction leading into the 54-bead circle)
  nodes.push({
    id: 'dec-1-large',
    index: idx++,
    kind: 'large-mystery',
    x: cx,
    y: 648,
    r: 15.5,
    decadeIndex: 0,
    prayerType: 'mystery-our-father',
  });

  // 2. Circular Loop: exactly 54 beads (50 small + 4 large dividers between the 5 decades)
  const ringItems: Array<Omit<BeadNode, 'index' | 'x' | 'y'>> = [];
  for (let d = 0; d < 5; d++) {
    if (d > 0) {
      ringItems.push({
        id: `dec-${d + 1}-large`,
        kind: 'large-mystery',
        r: 15.2,
        decadeIndex: d,
        prayerType: 'mystery-our-father',
      });
    }
    for (let b = 1; b <= 10; b++) {
      ringItems.push({
        id: `dec-${d + 1}-small-${b}`,
        kind: 'small-decade',
        r: 11.4,
        decadeIndex: d,
        beadInDecade: b,
        prayerType: 'hail-mary-decade',
      });
    }
  }

  // Exact mirror-symmetric angular spacing around the 54-bead ring:
  // bottom junction gap centered at 6 o'clock (Math.PI / 2), Decade III centered at 12 o'clock
  const bottomGapWeight = 1.85;
  const interGaps: number[] = [];
  for (let i = 0; i < ringItems.length - 1; i++) {
    const curIsLarge = ringItems[i].kind === 'large-mystery';
    const nextIsLarge = ringItems[i + 1].kind === 'large-mystery';
    interGaps.push(curIsLarge || nextIsLarge ? 1.42 : 1.0);
  }
  const totalRingWeight =
    bottomGapWeight + interGaps.reduce((sum, w) => sum + w, 0);

  const ringAngles: number[] = [];
  let accWeight = bottomGapWeight / 2;
  ringItems.forEach((item, i) => {
    const angle = Math.PI / 2 + (accWeight / totalRingWeight) * Math.PI * 2;
    ringAngles.push(angle);
    nodes.push({
      ...item,
      index: idx++,
      x: cx + Math.cos(angle) * radius,
      y: circleY + Math.sin(angle) * radius,
    });
    if (i < interGaps.length) {
      accWeight += interGaps[i];
    }
  });

  // Roman numeral markers (I–V) centered cleanly inside each decade arc
  const romanNumerals = ['I', 'II', 'III', 'IV', 'V'];
  const romanMarkers: Array<{ label: string; x: number; y: number; decadeIndex: number }> = [];
  const innerR = radius - 34;
  for (let d = 0; d < 5; d++) {
    // Each decade's 10 small beads sit at ring indices: d*11 .. d*11 + 9
    const midLeftIdx = d * 11 + 4;
    const midRightIdx = d * 11 + 5;
    const midAngle = (ringAngles[midLeftIdx] + ringAngles[midRightIdx]) / 2;
    romanMarkers.push({
      label: romanNumerals[d],
      x: cx + Math.cos(midAngle) * innerR,
      y: circleY + Math.sin(midAngle) * innerR,
      decadeIndex: d,
    });
  }

  // Cord: straight vertical stem from cross up to the 6 o'clock junction + full 54-bead circle
  const cordPath = `M ${cx} 866 L ${cx} ${junctionY} M ${cx + radius} ${circleY} A ${radius} ${radius} 0 1 0 ${cx - radius} ${circleY} A ${radius} ${radius} 0 1 0 ${cx + radius} ${circleY}`;

  return {
    viewBox: `0 0 ${width} ${height}`,
    width,
    height,
    nodes,
    cordPath,
    center: { x: cx, y: circleY, r: radius },
    romanMarkers,
  };
}
