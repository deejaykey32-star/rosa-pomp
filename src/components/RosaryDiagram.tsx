import React, { useEffect, useMemo, useState } from 'react';
import {
  BeadColors,
  BeadDescriptionOverride,
  BeadNode,
  CustomLabels,
  RosaryColorTheme,
  RosaryLanguage,
  RosaryLayoutType,
} from '../types/rosary';
import {
  buildRosaryGeometry,
  getReadableInk,
  isTransparentColor,
  resolveBeadFill,
  resolveBeadLabel,
} from '../utils/rosaryGeometry';
import { LANGUAGE_PACKS } from '../data/rosaryData';

interface RosaryDiagramProps {
  layout: RosaryLayoutType;
  language: RosaryLanguage;
  theme: RosaryColorTheme;
  colors: BeadColors;
  labels: CustomLabels;
  descriptions?: Record<string, BeadDescriptionOverride>;
  activeIndex: number;
  activeDecadeNumber?: number; // 1..5 for single-decade layouts
  onSelectBead?: (node: BeadNode) => void;
  compact?: boolean;
  svgRef?: React.RefObject<SVGSVGElement | null>;
  centerTitle?: string;
  centerSubtitle?: string;
}

export const RosaryDiagram: React.FC<RosaryDiagramProps> = ({
  layout,
  language,
  theme,
  colors,
  labels,
  descriptions,
  activeIndex,
  activeDecadeNumber = 1,
  onSelectBead,
  compact = false,
  svgRef,
  centerTitle,
  centerSubtitle,
}) => {
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    if (compact || typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 639px)');
    const handleChange = () => setIsMobileViewport(mq.matches);
    handleChange();
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, [compact]);

  const useVerticalLinear = !compact && layout === 'linear-decade' && isMobileViewport;

  const geometry = useMemo(
    () => buildRosaryGeometry(layout, { verticalLinear: useVerticalLinear }),
    [layout, useVerticalLinear]
  );
  const pack = LANGUAGE_PACKS[language];
  const isDark = theme === 'nocturnal';
  const cordIsTransparent = isTransparentColor(colors.cord);

  const activeRingColor = isDark ? '#E5C06E' : '#9A6B2F';
  const strokeNeutral = isDark ? 'rgba(255,255,255,0.28)' : 'rgba(28,25,23,0.28)';
  const transparentStroke = isDark ? 'rgba(242,237,228,0.68)' : 'rgba(28,25,23,0.62)';
  const centerInk = isDark ? '#F2EDE4' : '#1C1917';
  const centerMuted = isDark ? '#A5A096' : '#6B645C';
  const highlightId = `bead-highlight-${layout}-${compact ? 'sm' : 'lg'}`;
  const shadowId = `bead-shadow-${layout}-${compact ? 'sm' : 'lg'}`;

  const svgSizeClass = compact
    ? layout === 'linear-decade'
      ? 'max-h-[92px]'
      : 'max-h-[168px]'
    : layout === 'linear-decade'
    ? useVerticalLinear
      ? 'max-w-[260px]'
      : 'max-w-[1040px]'
    : layout === 'circle-decade' || layout === 'cross-ten'
    ? 'max-w-[340px] sm:max-w-[400px]'
    : 'max-w-[420px] sm:max-w-[500px]';

  const introCaption =
    language === 'pl'
      ? 'Wstęp (1 + 3)'
      : language === 'la'
      ? 'Introductio (I + III)'
      : 'Intro (1 + 3)';

  const decadeCaption =
    language === 'pl'
      ? `Dziesiątka (${pack.controls.decadeOfFive} ${activeDecadeNumber} / 5)`
      : language === 'la'
      ? `Decas (${pack.controls.decadeOfFive} ${activeDecadeNumber} / V)`
      : `Decade (${pack.controls.decadeOfFive} ${activeDecadeNumber} / 5)`;

  return (
    <svg
      ref={svgRef}
      viewBox={geometry.viewBox}
      className={`w-full h-auto select-none touch-manipulation ${svgSizeClass} mx-auto block`}
      role="img"
      aria-label={`${pack.layouts[layout].title} — ${pack.langName}`}
    >
      <defs>
        <radialGradient id={highlightId} cx="32%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.42" />
          <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
        </radialGradient>
        <filter id={shadowId} x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow
            dx="0"
            dy="2"
            stdDeviation="2.2"
            floodColor="#000000"
            floodOpacity={isDark ? '0.45' : '0.18'}
          />
        </filter>
      </defs>

      {/* Connecting rosary cord */}
      {!cordIsTransparent && (
        <path
          d={geometry.cordPath}
          fill="none"
          stroke={colors.cord}
          strokeWidth={compact ? 3.5 : layout === 'circle-full' ? 2.8 : 3.2}
          strokeLinecap="round"
          opacity={0.85}
        />
      )}

      {/* Horizontal linear section captions (desktop full mode) */}
      {layout === 'linear-decade' && !compact && !useVerticalLinear && (
        <g
          fontFamily="'Plus Jakarta Sans', sans-serif"
          fontSize="11"
          fontWeight="600"
          fill={centerMuted}
          textAnchor="middle"
        >
          <text x={72} y={178}>
            {pack.beadKinds.cross}
          </text>
          <text x={232} y={178}>
            {introCaption}
          </text>
          <line
            x1={142}
            y1={162}
            x2={316}
            y2={162}
            stroke={strokeNeutral}
            strokeWidth={1}
          />
          <text x={680} y={178}>
            {decadeCaption}
          </text>
          <line
            x1={356}
            y1={162}
            x2={988}
            y2={162}
            stroke={strokeNeutral}
            strokeWidth={1}
          />
        </g>
      )}

      {/* Vertical linear section captions (mobile smartphone portrait mode) */}
      {layout === 'linear-decade' && !compact && useVerticalLinear && (
        <g
          fontFamily="'Plus Jakarta Sans', sans-serif"
          fontSize="11"
          fontWeight="600"
          fill={centerMuted}
          textAnchor="start"
        >
          <text x={156} y={56}>
            {pack.beadKinds.cross}
          </text>
          <line x1={148} y1={116} x2={148} y2={280} stroke={strokeNeutral} strokeWidth={1} />
          <text x={156} y={204}>
            {introCaption}
          </text>
          <line x1={148} y1={314} x2={148} y2={858} stroke={strokeNeutral} strokeWidth={1} />
          <text x={156} y={336}>
            {pack.controls.decadeOfFive} {activeDecadeNumber} / 5
          </text>
        </g>
      )}

      {/* Subtle straight-stem label for Type 2 (circle-decade) */}
      {layout === 'circle-decade' && !compact && (
        <g
          fontFamily="'Plus Jakarta Sans', sans-serif"
          fontSize="11"
          fontWeight="600"
          fill={centerMuted}
          textAnchor="start"
        >
          <line x1={276} y1={402} x2={276} y2={560} stroke={strokeNeutral} strokeWidth={1} />
          <text x={286} y={484}>
            {introCaption}
          </text>
          <text x={286} y={636}>
            {pack.beadKinds.cross}
          </text>
        </g>
      )}

      {/* Subtle cross label for Type 4 (cross-ten: cross on ring + 10 beads) */}
      {layout === 'cross-ten' && !compact && (
        <g
          fontFamily="'Plus Jakarta Sans', sans-serif"
          fontSize="11"
          fontWeight="600"
          fill={centerMuted}
          textAnchor="middle"
        >
          <text x={240} y={446}>
            {pack.beadKinds.cross}
          </text>
        </g>
      )}

      {/* Subtle straight-stem label for Type 3 (circle-full: linear intro + 54-bead circle) */}
      {layout === 'circle-full' && !compact && (
        <g
          fontFamily="'Plus Jakarta Sans', sans-serif"
          fontSize="12"
          fontWeight="600"
          fill={centerMuted}
          textAnchor="start"
        >
          <line x1={374} y1={640} x2={374} y2={812} stroke={strokeNeutral} strokeWidth={1} />
          <text x={386} y={730}>
            {language === 'pl'
              ? 'Wstęp liniowy (1 + 3 + 1)'
              : language === 'la'
              ? 'Introductio (I + III + I)'
              : 'Linear intro (1 + 3 + 1)'}
          </text>
          <text x={386} y={870}>
            {pack.beadKinds.cross}
          </text>
        </g>
      )}

      {/* Subtle inner decorative ring & centerpiece for circular layouts */}
      {geometry.center && (
        <g>
          <circle
            cx={geometry.center.x}
            cy={geometry.center.y}
            r={geometry.center.r - (layout === 'circle-full' ? 56 : 44)}
            fill="none"
            stroke={strokeNeutral}
            strokeWidth={1}
            strokeDasharray="3 5"
          />

          {/* Roman numeral decade markers for Type 3 */}
          {geometry.romanMarkers &&
            !compact &&
            geometry.romanMarkers.map((m) => (
              <text
                key={m.label}
                x={m.x}
                y={m.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontFamily="'Cormorant Garamond', serif"
                fontSize="16"
                fontWeight="700"
                fill={centerMuted}
              >
                {m.label}
              </text>
            ))}

          {/* Center Medallion text */}
          {!compact && (
            <g textAnchor="middle">
              <text
                x={geometry.center.x}
                y={geometry.center.y - 22}
                fontFamily="'Plus Jakarta Sans', sans-serif"
                fontSize={layout === 'circle-decade' ? '11' : '12'}
                fontWeight="600"
                letterSpacing="0.06em"
                fill={centerMuted}
              >
                {centerSubtitle ||
                  `${pack.controls.beadProgress} ${activeIndex + 1} / ${geometry.nodes.length}`}
              </text>
              <text
                x={geometry.center.x}
                y={geometry.center.y + 6}
                fontFamily="'Cormorant Garamond', serif"
                fontSize={layout === 'circle-full' ? '30' : '24'}
                fontWeight="600"
                fill={centerInk}
              >
                {centerTitle ||
                  (layout === 'circle-decade' || layout === 'cross-ten'
                    ? `${pack.controls.decadeOfFive} ${activeDecadeNumber} / 5`
                    : 'Rosarium')}
              </text>
              <text
                x={geometry.center.x}
                y={geometry.center.y + 32}
                fontFamily="'IBM Plex Mono', monospace"
                fontSize="13"
                fill={activeRingColor}
              >
                {`${activeIndex + 1} / ${geometry.nodes.length}`}
              </text>
            </g>
          )}
        </g>
      )}

      {/* Render all beads + Cross */}
      {geometry.nodes.map((node) => {
        const fill = resolveBeadFill(node, colors);
        const isTransparent = isTransparentColor(fill);
        const ink = getReadableInk(fill, isDark);
        const label = resolveBeadLabel(node, labels);
        const isActive = !compact && node.index === activeIndex;
        const isCompleted = !compact && node.index < activeIndex;
        const isInteractive = Boolean(onSelectBead) && !compact;

        const customDesc = descriptions?.[node.id];
        const tooltipText = customDesc?.title
          ? customDesc.text
            ? `${customDesc.title} — ${customDesc.text}`
            : customDesc.title
          : customDesc?.text || '';

        if (node.kind === 'cross') {
          const armH = compact ? node.r * 1.45 : node.r * 1.5;
          const armW = compact ? node.r * 1.15 : node.r * 1.22;
          const barThick = compact ? node.r * 0.56 : node.r * 0.58;
          const xStroke = isActive
            ? activeRingColor
            : isTransparent
            ? transparentStroke
            : strokeNeutral;

          // Clean single-outline cross polygon path (looks crisp for both solid and transparent cross!)
          const hT = barThick / 2;
          const topBarY = -barThick * 0.85;
          const botBarY = topBarY + barThick;
          const botStemY = armH * 1.18;
          const crossPath = `M ${-hT} ${-armH} H ${hT} V ${topBarY} H ${armW} V ${botBarY} H ${hT} V ${botStemY} H ${-hT} V ${botBarY} H ${-armW} V ${topBarY} H ${-hT} Z`;

          return (
            <g
              key={node.id}
              transform={`translate(${node.x}, ${node.y})`}
              onClick={() => onSelectBead?.(node)}
              className={isInteractive ? 'cursor-pointer group focus:outline-none' : undefined}
              tabIndex={isInteractive ? 0 : undefined}
              role={isInteractive ? 'button' : undefined}
              aria-label={`${customDesc?.title || pack.beadKinds.cross}${label ? ` (${label})` : ''}`}
              onKeyDown={(e) => {
                if (isInteractive && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onSelectBead?.(node);
                }
              }}
            >
              {tooltipText && <title>{tooltipText}</title>}
              {/* Generous invisible touch hitbox for mobile */}
              {isInteractive && <circle r={armH + 10} fill="transparent" />}

              {isActive && (
                <circle
                  r={armH + 8}
                  fill="none"
                  stroke={activeRingColor}
                  strokeWidth={2.5}
                  strokeDasharray="4 3"
                />
              )}

              {/* Latin Cross silhouette (solid or transparent outline) */}
              <path
                d={crossPath}
                fill={isTransparent ? 'none' : fill}
                stroke={xStroke}
                strokeWidth={isActive ? 2.2 : isTransparent ? 1.8 : 1.2}
                strokeLinejoin="round"
                filter={!compact && !isTransparent ? `url(#${shadowId})` : undefined}
              />

              {label && (
                <text
                  x={0}
                  y={-barThick * 0.34}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontFamily="'Plus Jakarta Sans', 'Noto Sans', sans-serif"
                  fontSize={compact ? Math.max(8, node.r * 0.52) : Math.max(11, node.r * 0.56)}
                  fontWeight="700"
                  fill={ink}
                  pointerEvents="none"
                >
                  {label}
                </text>
              )}
            </g>
          );
        }

        const fontSize = compact
          ? Math.max(7, node.r * 0.78)
          : label.length > 1
          ? Math.max(9, node.r * 0.68)
          : Math.max(10.5, node.r * 0.82);

        return (
          <g
            key={node.id}
            transform={`translate(${node.x}, ${node.y})`}
            onClick={() => onSelectBead?.(node)}
            className={isInteractive ? 'cursor-pointer group focus:outline-none' : undefined}
            tabIndex={isInteractive ? 0 : undefined}
            role={isInteractive ? 'button' : undefined}
            aria-label={`${customDesc?.title || pack.beadKinds[node.kind]} #${node.index + 1}${label ? ` (${label})` : ''}`}
            onKeyDown={(e) => {
              if (isInteractive && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                onSelectBead?.(node);
              }
            }}
          >
            {tooltipText && <title>{tooltipText}</title>}
            {/* Expanded transparent touch target for reliable smartphone taps */}
            {isInteractive && (
              <circle r={Math.max(node.r + 7, layout === 'circle-full' ? 14 : 22)} fill="transparent" />
            )}

            {/* Active focus halo */}
            {isActive && (
              <circle
                r={node.r + 5.5}
                fill="none"
                stroke={activeRingColor}
                strokeWidth={2.4}
              />
            )}

            {/* Base bead sphere (solid or transparent crystal outline) */}
            <circle
              r={node.r}
              fill={isTransparent ? 'none' : fill}
              stroke={
                isActive
                  ? activeRingColor
                  : isTransparent
                  ? transparentStroke
                  : strokeNeutral
              }
              strokeWidth={isActive ? 2.1 : isTransparent ? 1.8 : 1.15}
              filter={!compact && !isTransparent ? `url(#${shadowId})` : undefined}
              opacity={isCompleted ? 0.88 : 1}
            />

            {/* Subtle 3D sheen overlay (solid beads only) */}
            {!isTransparent && (
              <circle r={node.r} fill={`url(#${highlightId})`} pointerEvents="none" />
            )}

            {/* Subtle completed inner ring */}
            {isCompleted && (
              <circle
                r={node.r - 2.4}
                fill="none"
                stroke={ink}
                strokeOpacity={0.32}
                strokeWidth={1}
                pointerEvents="none"
              />
            )}

            {/* Bead letter code (omitted when blank or hidden) */}
            {label && (
              <text
                x={0}
                y={0.5}
                textAnchor="middle"
                dominantBaseline="central"
                fontFamily="'Plus Jakarta Sans', 'Noto Sans', sans-serif"
                fontSize={fontSize}
                fontWeight="700"
                fill={ink}
                pointerEvents="none"
              >
                {label}
              </text>
            )}

            {/* Decade bead number (horizontal linear: below; vertical linear: left side) */}
            {layout === 'linear-decade' && !compact && node.beadInDecade !== undefined && (
              <text
                x={useVerticalLinear ? -(node.r + 16) : 0}
                y={useVerticalLinear ? 0.5 : node.r + 16}
                textAnchor="middle"
                dominantBaseline={useVerticalLinear ? 'central' : 'auto'}
                fontFamily="'IBM Plex Mono', monospace"
                fontSize="11"
                fill={centerMuted}
                pointerEvents="none"
              >
                {node.beadInDecade}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};
