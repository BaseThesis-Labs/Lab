import React from "react";
import { CANVAS, Figure, PlateHead, size } from "./Figure";
import { getTokens } from "./tokens";
import type { Theme } from "./tokens";
import { confinementCore, confinementKeyed, confinementRings } from "./data";

export interface ConfinementLayersProps {
  theme?: Theme;
  n?: number;
  minWidth?: number;
  caption?: React.ReactNode;
}

const HEAD = 42;
const INSET_X = 26;
const INSET_TOP = 30;
const INSET_BOTTOM = 12;
const CORE_H = 46;
const NOTE_H = 14;

/**
 * Nested rings, drawn as nested rings. What each layer is *for* is prose, not label
 * text: the plate's job is to show that the model's code sits at the bottom of a
 * stack of six, each of which it would have to defeat separately.
 */
export const ConfinementLayers: React.FC<ConfinementLayersProps> = ({
  theme = "light",
  n,
  minWidth,
  caption,
}) => {
  const t = getTokens(theme);
  const uid = React.useId().replace(/:/g, "");
  const hatch = `hatch-${uid}`;

  const rings = confinementRings.length;
  const innerW = CANVAS - 2 * INSET_X * rings;
  const notesTop = HEAD + INSET_TOP * rings + CORE_H + INSET_BOTTOM * rings + 8;
  const height = notesTop + confinementKeyed.length * NOTE_H + 4;

  return (
    <Figure
      n={n}
      theme={theme}
      minWidth={minWidth}
      caption={
        caption ?? (
          <>
            The build executes at the centre of six enclosing layers, each independently
            sufficient against a different class. The innermost region is the only place
            model-authored code exists: the same untrusted region hatched above. Each
            layer eliminates a capability rather than filtering its use.
          </>
        )
      }
    >
      <svg
        viewBox={`0 0 ${CANVAS} ${height}`}
        width="100%"
        role="img"
        aria-label="Six nested confinement layers around the model-authored build code"
        style={{ display: "block", fontFamily: t.fontSans }}
      >
        <defs>
          <pattern id={hatch} width={6} height={6} patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
            <line x1={0} y1={0} x2={0} y2={6} stroke={t.hatch} strokeWidth={1.4} />
          </pattern>
        </defs>

        <PlateHead t={t} title="Confinement" sub="six enclosing layers, outermost first" />

        {confinementRings.map((ring, i) => {
          const x = INSET_X * i;
          const yTop = HEAD + INSET_TOP * i;
          const w = CANVAS - 2 * x;
          const h =
            INSET_TOP * (rings - i) + CORE_H + INSET_BOTTOM * (rings - i);
          return (
            <g key={ring.label}>
              <rect
                x={x}
                y={yTop}
                width={w}
                height={h}
                rx={8}
                fill={i === 0 ? t.panel : "none"}
                stroke={t.rule}
                strokeWidth={1}
              />
              <text x={x + 12} y={yTop + 19} fill={t.ink} fontSize={size.small} fontWeight={500}>
                {ring.label}
                {ring.note && (
                  <tspan fill={t.faint} fontWeight={400}>
                    {"  \u00b7  "}
                    {ring.note}
                  </tspan>
                )}
              </text>
            </g>
          );
        })}

        {/* the untrusted core */}
        <g>
          <rect
            x={INSET_X * rings}
            y={HEAD + INSET_TOP * rings}
            width={innerW}
            height={CORE_H}
            rx={6}
            fill={`url(#${hatch})`}
            stroke={t.refuse}
            strokeWidth={1}
            strokeDasharray="5 3"
          />
          <text
            x={CANVAS / 2}
            y={HEAD + INSET_TOP * rings + 20}
            fill={t.ink}
            fontSize={size.small}
            fontWeight={600}
            textAnchor="middle"
          >
            {confinementCore.label}
          </text>
          <text
            x={CANVAS / 2}
            y={HEAD + INSET_TOP * rings + 35}
            fill={t.refuse}
            fontSize={size.tiny}
            textAnchor="middle"
            letterSpacing=".08em"
          >
            {confinementCore.note.toUpperCase()}
          </text>
        </g>

        {/* the two layers that carry the guarantee */}
        {confinementKeyed.map((k, i) => (
          <text
            key={i}
            x={0}
            y={notesTop + 10 + i * NOTE_H}
            fill={t.faint}
            fontSize={size.tiny}
          >
            {"\u00b7 "}
            {k}
          </text>
        ))}
      </svg>
    </Figure>
  );
};
