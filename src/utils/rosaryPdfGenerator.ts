import { jsPDF } from 'jspdf';
import {
  BeadColors,
  CustomLabels,
  PrayerMode,
  RosaryLanguage,
  RosaryVariation,
  VariationConfig,
} from '../types/rosary';
import {
  ALL_24_VARIATIONS,
  createDefaultVariationConfig,
  LANGUAGE_PACKS,
} from '../data/rosaryData';
import {
  buildRosaryGeometry,
  getReadableInk,
  isTransparentColor,
  resolveBeadFill,
  resolveBeadLabel,
} from './rosaryGeometry';

export interface PdfGenerationOptions {
  uiLanguage: RosaryLanguage;
  prayerMode?: PrayerMode;
  activeVariationId: string;
  variationsConfig: Record<string, VariationConfig>;
  usePerVariantEdits: boolean;
  onProgress?: (current: number, total: number) => void;
}

const PAGE_W = 1240; // ~150 DPI A4 Portrait
const PAGE_H = 1754;

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildVariationSvgString(
  variation: RosaryVariation,
  colors: BeadColors,
  labels: CustomLabels
): { svg: string; width: number; height: number } {
  const geo = buildRosaryGeometry(variation.layout, { verticalLinear: false });
  const vPack = LANGUAGE_PACKS[variation.language];
  const isDark = variation.theme === 'nocturnal';
  const strokeNeutral = isDark ? 'rgba(255,255,255,0.28)' : 'rgba(28,25,23,0.28)';
  const transparentStroke = isDark ? 'rgba(242,237,228,0.70)' : 'rgba(28,25,23,0.62)';
  const centerInk = isDark ? '#F2EDE4' : '#1C1917';
  const centerMuted = isDark ? '#A5A096' : '#6B645C';
  const accentColor = isDark ? '#D4A853' : '#9A6B2F';
  const cordTransparent = isTransparentColor(colors.cord);

  const introCaption =
    variation.language === 'pl'
      ? 'Wstęp (1 + 3)'
      : variation.language === 'la'
      ? 'Introductio (I + III)'
      : 'Intro (1 + 3)';
  const decadeCaption =
    variation.language === 'pl'
      ? 'Dziesiątka (1–10)'
      : variation.language === 'la'
      ? 'Decas (I–X)'
      : 'Decade (1–10)';

  let inner = `
    <defs>
      <radialGradient id="pdfBeadSheen" cx="32%" cy="28%" r="70%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.40" />
        <stop offset="55%" stop-color="#FFFFFF" stop-opacity="0.06" />
        <stop offset="100%" stop-color="#000000" stop-opacity="0.22" />
      </radialGradient>
    </defs>
    ${
      cordTransparent
        ? ''
        : `<path d="${geo.cordPath}" fill="none" stroke="${colors.cord}" stroke-width="${
            variation.layout === 'circle-full' ? 2.8 : 3.2
          }" stroke-linecap="round" opacity="0.88" />`
    }
  `;

  if (variation.layout === 'linear-decade') {
    inner += `
      <g font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12" font-weight="600" fill="${centerMuted}" text-anchor="middle">
        <text x="72" y="182">${escapeXml(vPack.beadKinds.cross)}</text>
        <text x="232" y="182">${escapeXml(introCaption)}</text>
        <line x1="142" y1="164" x2="316" y2="164" stroke="${strokeNeutral}" stroke-width="1" />
        <text x="680" y="182">${escapeXml(decadeCaption)}</text>
        <line x1="356" y1="164" x2="988" y2="164" stroke="${strokeNeutral}" stroke-width="1" />
      </g>
    `;
  }

  if (variation.layout === 'circle-decade') {
    inner += `
      <g font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12" font-weight="600" fill="${centerMuted}" text-anchor="start">
        <line x1="276" y1="402" x2="276" y2="560" stroke="${strokeNeutral}" stroke-width="1" />
        <text x="286" y="484">${escapeXml(introCaption)}</text>
        <text x="286" y="636">${escapeXml(vPack.beadKinds.cross)}</text>
      </g>
    `;
  }

  if (variation.layout === 'cross-ten') {
    inner += `
      <g font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12" font-weight="600" fill="${centerMuted}" text-anchor="middle">
        <text x="240" y="446">${escapeXml(vPack.beadKinds.cross)}</text>
      </g>
    `;
  }

  if (variation.layout === 'circle-full') {
    const fullIntroCaption =
      variation.language === 'pl'
        ? 'Wstęp liniowy (1 + 3 + 1)'
        : variation.language === 'la'
        ? 'Introductio (I + III + I)'
        : 'Linear intro (1 + 3 + 1)';
    inner += `
      <g font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="12" font-weight="600" fill="${centerMuted}" text-anchor="start">
        <line x1="374" y1="640" x2="374" y2="812" stroke="${strokeNeutral}" stroke-width="1" />
        <text x="386" y="730">${escapeXml(fullIntroCaption)}</text>
        <text x="386" y="870">${escapeXml(vPack.beadKinds.cross)}</text>
      </g>
    `;
  }

  if (geo.center) {
    inner += `
      <circle cx="${geo.center.x}" cy="${geo.center.y}" r="${
        geo.center.r - (variation.layout === 'circle-full' ? 56 : 44)
      }" fill="none" stroke="${strokeNeutral}" stroke-width="1" stroke-dasharray="3 5" />
    `;
    if (geo.romanMarkers) {
      for (const m of geo.romanMarkers) {
        inner += `
          <text x="${m.x.toFixed(1)}" y="${m.y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="Cormorant Garamond, Georgia, serif" font-size="16" font-weight="700" fill="${centerMuted}">${escapeXml(m.label)}</text>
        `;
      }
    }
    const centerTitle =
      variation.layout === 'circle-full'
        ? 'Rosarium'
        : variation.language === 'pl'
        ? 'Dziesiątka'
        : variation.language === 'la'
        ? 'Decas'
        : 'Decade';
    const centerCount =
      variation.layout === 'circle-full'
        ? '54 (50 + 4)'
        : variation.layout === 'cross-ten'
        ? '1 + 10'
        : `${geo.nodes.length} ${
            variation.language === 'pl' ? 'el.' : variation.language === 'la' ? 'el.' : 'items'
          }`;
    inner += `
      <g text-anchor="middle">
        <text x="${geo.center.x}" y="${geo.center.y - 18}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="11" font-weight="600" fill="${centerMuted}">${escapeXml(vPack.langName.toUpperCase())}</text>
        <text x="${geo.center.x}" y="${geo.center.y + 10}" font-family="Cormorant Garamond, Georgia, serif" font-size="${
          variation.layout === 'circle-full' ? 30 : 25
        }" font-weight="600" fill="${centerInk}">${escapeXml(centerTitle)}</text>
        <text x="${geo.center.x}" y="${geo.center.y + 34}" font-family="IBM Plex Mono, monospace" font-size="12" fill="${accentColor}">${escapeXml(centerCount)}</text>
      </g>
    `;
  }

  for (const node of geo.nodes) {
    const fill = resolveBeadFill(node, colors);
    const isTransp = isTransparentColor(fill);
    const ink = getReadableInk(fill, isDark);
    const label = resolveBeadLabel(node, labels);

    if (node.kind === 'cross') {
      const armH = node.r * 1.5;
      const armW = node.r * 1.22;
      const barThick = node.r * 0.58;
      const hT = barThick / 2;
      const topBarY = -barThick * 0.85;
      const botBarY = topBarY + barThick;
      const botStemY = armH * 1.18;
      const crossPath = `M ${(-hT).toFixed(1)} ${(-armH).toFixed(1)} H ${hT.toFixed(
        1
      )} V ${topBarY.toFixed(1)} H ${armW.toFixed(1)} V ${botBarY.toFixed(
        1
      )} H ${hT.toFixed(1)} V ${botStemY.toFixed(1)} H ${(-hT).toFixed(
        1
      )} V ${botBarY.toFixed(1)} H ${(-armW).toFixed(1)} V ${topBarY.toFixed(
        1
      )} H ${(-hT).toFixed(1)} Z`;

      inner += `
        <g transform="translate(${node.x.toFixed(1)}, ${node.y.toFixed(1)})">
          <path d="${crossPath}" fill="${isTransp ? 'none' : fill}" stroke="${
        isTransp ? transparentStroke : strokeNeutral
      }" stroke-width="${isTransp ? '1.8' : '1.2'}" stroke-linejoin="round" />
          ${
            label
              ? `<text x="0" y="${(-barThick * 0.34).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-family="Plus Jakarta Sans, Noto Sans, Arial, sans-serif" font-size="${Math.max(
                  11,
                  node.r * 0.56
                ).toFixed(1)}" font-weight="700" fill="${ink}">${escapeXml(label)}</text>`
              : ''
          }
        </g>
      `;
    } else {
      const fontSize =
        label.length > 1 ? Math.max(9, node.r * 0.68) : Math.max(10.5, node.r * 0.82);
      inner += `
        <g transform="translate(${node.x.toFixed(1)}, ${node.y.toFixed(1)})">
          <circle r="${node.r}" fill="${isTransp ? 'none' : fill}" stroke="${
        isTransp ? transparentStroke : strokeNeutral
      }" stroke-width="${isTransp ? '1.8' : '1.15'}" />
          ${isTransp ? '' : `<circle r="${node.r}" fill="url(#pdfBeadSheen)" />`}
          ${
            label
              ? `<text x="0" y="0.5" text-anchor="middle" dominant-baseline="central" font-family="Plus Jakarta Sans, Noto Sans, Arial, sans-serif" font-size="${fontSize.toFixed(
                  1
                )}" font-weight="700" fill="${ink}">${escapeXml(label)}</text>`
              : ''
          }
          ${
            variation.layout === 'linear-decade' && node.beadInDecade !== undefined
              ? `<text x="0" y="${(node.r + 16).toFixed(1)}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10.5" fill="${centerMuted}">${node.beadInDecade}</text>`
              : ''
          }
        </g>
      `;
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${geo.width}" height="${geo.height}" viewBox="${geo.viewBox}">${inner}</svg>`;
  return { svg, width: geo.width, height: geo.height };
}

function loadSvgImage(svgMarkup: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
  });
}

async function renderVariationPage(
  canvas: HTMLCanvasElement,
  variation: RosaryVariation,
  options: PdfGenerationOptions
): Promise<string> {
  const ctx = canvas.getContext('2d')!;
  const isDark = variation.theme === 'nocturnal';

  const variantConfig: VariationConfig =
    options.usePerVariantEdits && options.variationsConfig[variation.id]
      ? options.variationsConfig[variation.id]
      : createDefaultVariationConfig(variation.language, variation.theme);

  const activeColors: BeadColors = variantConfig.colors;
  const activeLabels: CustomLabels = variantConfig.labels;

  const bg =
    variation.layout === 'linear-decade'
      ? isDark
        ? '#000000'
        : '#FFFFFF'
      : isDark
      ? '#101217'
      : '#F7F4EE';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);

  // Render pure, full-page centered SVG diagram of this rosary variation
  const { svg, width: svgW, height: svgH } = buildVariationSvgString(
    variation,
    activeColors,
    activeLabels
  );
  const svgImg = await loadSvgImage(svg);

  const marginX = 64;
  const marginY = 72;
  const maxDrawW = PAGE_W - marginX * 2;
  const maxDrawH = PAGE_H - marginY * 2;
  const scale = Math.min(maxDrawW / svgW, maxDrawH / svgH);
  const drawW = svgW * scale;
  const drawH = svgH * scale;
  const drawX = (PAGE_W - drawW) / 2;
  const drawY = (PAGE_H - drawH) / 2;

  ctx.drawImage(svgImg, drawX, drawY, drawW, drawH);

  return canvas.toDataURL('image/jpeg', 0.94);
}

async function renderLinearGroupPage(
  canvas: HTMLCanvasElement,
  variations: RosaryVariation[],
  isDark: boolean,
  options: PdfGenerationOptions
): Promise<string> {
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = isDark ? '#000000' : '#FFFFFF';
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);

  const marginX = 56;
  const marginY = 120;
  const usableW = PAGE_W - marginX * 2;
  const usableH = PAGE_H - marginY * 2;
  const slotCount = Math.max(1, variations.length);
  const slotH = usableH / slotCount;

  for (let idx = 0; idx < variations.length; idx++) {
    const variation = variations[idx];
    const variantConfig: VariationConfig =
      options.usePerVariantEdits && options.variationsConfig[variation.id]
        ? options.variationsConfig[variation.id]
        : createDefaultVariationConfig(variation.language, variation.theme);

    const { svg, width: svgW, height: svgH } = buildVariationSvgString(
      variation,
      variantConfig.colors,
      variantConfig.labels
    );
    const svgImg = await loadSvgImage(svg);

    const maxDrawH = slotH - 64;
    const scale = Math.min(usableW / svgW, maxDrawH / svgH);
    const drawW = svgW * scale;
    const drawH = svgH * scale;
    const drawX = (PAGE_W - drawW) / 2;
    const slotTop = marginY + idx * slotH;
    const drawY = slotTop + (slotH - drawH) / 2;

    ctx.drawImage(svgImg, drawX, drawY, drawW, drawH);
  }

  return canvas.toDataURL('image/jpeg', 0.94);
}

/**
 * Generates and downloads a clean A4 PDF containing ONLY the visualizations
 * of all 24 rosary variations:
 * - Page 1: 3 linear-decade variations on a pure white background (#FFFFFF)
 * - Page 2: 3 linear-decade variations on a pure black background (#000000)
 * - Pages 3–20: remaining 18 circular variations (1 per page)
 */
export async function generateAll24VariationsPdf(
  options: PdfGenerationOptions
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const canvas = document.createElement('canvas');
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const linearLight = ALL_24_VARIATIONS.filter(
    (v) => v.layout === 'linear-decade' && v.theme === 'alabaster'
  );
  const linearDark = ALL_24_VARIATIONS.filter(
    (v) => v.layout === 'linear-decade' && v.theme === 'nocturnal'
  );
  const otherVariations = ALL_24_VARIATIONS.filter(
    (v) => v.layout !== 'linear-decade'
  );

  const totalPages = 2 + otherVariations.length; // 20 pages covering all 24 variants
  let currentPage = 0;

  // Page 1: 3 linear variations on pure white background
  currentPage++;
  options.onProgress?.(currentPage, totalPages);
  const whiteLinearImg = await renderLinearGroupPage(
    canvas,
    linearLight,
    false,
    options
  );
  pdf.addImage(whiteLinearImg, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
  await new Promise((r) => setTimeout(r, 10));

  // Page 2: 3 linear variations on pure black background
  currentPage++;
  options.onProgress?.(currentPage, totalPages);
  const blackLinearImg = await renderLinearGroupPage(
    canvas,
    linearDark,
    true,
    options
  );
  pdf.addPage('a4', 'portrait');
  pdf.addImage(blackLinearImg, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
  await new Promise((r) => setTimeout(r, 10));

  // Pages 3..20: All remaining 18 circular variations (1 per page)
  for (let i = 0; i < otherVariations.length; i++) {
    const variation = otherVariations[i];
    currentPage++;
    options.onProgress?.(currentPage, totalPages);

    const pageImg = await renderVariationPage(canvas, variation, options);
    pdf.addPage('a4', 'portrait');
    pdf.addImage(pageImg, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');

    await new Promise((r) => setTimeout(r, 10));
  }

  const suffix = options.usePerVariantEdits ? 'wlasne-warianty' : 'palety-wersji';
  pdf.save(`rosarium-24-warianty-${options.uiLanguage}-${suffix}.pdf`);
}

/**
 * Generates and downloads a clean 1-page A4 PDF containing ONLY the visualization
 * of the chosen rosary variation.
 */
export async function generateSingleVariationPdf(
  variation: RosaryVariation,
  options: PdfGenerationOptions
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const canvas = document.createElement('canvas');
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageImg = await renderVariationPage(canvas, variation, options);
  pdf.addImage(pageImg, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');

  const numStr = String(variation.number).padStart(2, '0');
  pdf.save(
    `rosarium-wariant-${numStr}-${variation.layout}-${variation.language}-${variation.theme}.pdf`
  );
}

export const generateAll18VariationsPdf = generateAll24VariationsPdf;
