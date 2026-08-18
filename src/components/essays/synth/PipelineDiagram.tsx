import React from "react";
import { ArrowDef, CANVAS, Figure, PlateHead, size } from "./Figure";
import { getTokens } from "./tokens";
import type { Theme } from "./tokens";
import { boundaries, repairLoop, stages } from "./data";

export interface PipelineDiagramProps {
  theme?: Theme;
  n?: number;
  minWidth?: number;
  caption?: React.ReactNode;
}

/* The plate reads top to bottom: vertical space is free, horizontal space is not, so
   the ten stages stack and the fail-closed exits sit in a rail to their right. */
const HEAD = 42;
const ROW = 44;
const GAP = 9;
const RULE = 27; // vertical room a boundary rule takes above a stage

const RAIL = 20; // repair loop gutter
const BOX_X = RAIL + 8;
const BOX_W = 250;
const REF_X = BOX_X + BOX_W + 16;

export const PipelineDiagram: React.FC<PipelineDiagramProps> = ({
  theme = "light",
  n,
  minWidth,
  caption,
}) => {
  const t = getTokens(theme);
  const uid = React.useId().replace(/:/g, "");
  const hatch = `hatch-${uid}`;
  const arrow = `arr-${uid}`;
  const loop = `loop-${uid}`;

  // Lay the rows out once, so boundaries and the repair rail can be placed by id.
  const rowY: Record<string, number> = {};
  let y = HEAD;
  for (const s of stages) {
    if (boundaries.some((b) => b.beforeStage === s.id)) y += RULE;
    rowY[s.id] = y;
    y += ROW + GAP;
  }
  const height = y - GAP + 6;

  const first = stages[1]; // the repair loop re-enters at preflight
  const last = stages[stages.length - 2]; // and leaves from the verdict

  return (
    <Figure
      n={n}
      theme={theme}
      minWidth={minWidth}
      caption={
        caption ?? (
          <>
            The deployed pipeline, top to bottom. Each stage carries its own fail-closed
            exit, because refusal is the designed outcome whenever a guarantee cannot be
            discharged, not an error path bolted on afterwards. The three rules mark the
            points at which the trust label of the data changes.
          </>
        )
      }
    >
      <svg
        viewBox={`0 0 ${CANVAS} ${height}`}
        width="100%"
        role="img"
        aria-label="The ten-stage verified-compute pipeline, with the fail-closed exit beside each stage"
        style={{ display: "block", fontFamily: t.fontSans }}
      >
        <defs>
          <pattern id={hatch} width={6} height={6} patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
            <line x1={0} y1={0} x2={0} y2={6} stroke={t.hatch} strokeWidth={1.4} />
          </pattern>
          <ArrowDef id={arrow} color={t.rule} />
          <ArrowDef id={loop} color={t.verified} />
        </defs>

        <PlateHead
          t={t}
          title="The pipeline"
          sub={`ten stages, fail-closed \u00b7 ${repairLoop}`}
        />

        {/* boundary rules */}
        {boundaries.map((b) => {
          const by = rowY[b.beforeStage] - RULE + 14;
          return (
            <g key={b.label}>
              <line
                x1={BOX_X}
                y1={by}
                x2={CANVAS}
                y2={by}
                stroke={t.rule}
                strokeWidth={1}
                strokeDasharray="5 4"
              />
              <text x={BOX_X} y={by - 6} fill={t.muted} fontSize={size.tiny} letterSpacing=".08em">
                {b.label.toUpperCase()}
                <tspan fill={t.faint} letterSpacing="0">
                  {"  "}
                  {b.note}
                </tspan>
              </text>
            </g>
          );
        })}

        {/* stages */}
        {stages.map((s, i) => {
          const sy = rowY[s.id];
          const next = stages[i + 1];

          return (
            <g key={s.id}>
              {s.untrusted && (
                <rect
                  x={BOX_X - 6}
                  y={sy - 5}
                  width={CANVAS - BOX_X + 6}
                  height={ROW + 10}
                  rx={8}
                  fill={`url(#${hatch})`}
                  opacity={0.5}
                />
              )}

              <rect
                x={BOX_X}
                y={sy}
                width={BOX_W}
                height={ROW}
                rx={6}
                fill={t.panel}
                stroke={s.untrusted ? t.model : t.rule}
                strokeWidth={1}
              />
              <text x={BOX_X + 13} y={sy + ROW / 2 + 4} fill={t.faint} fontSize={size.tiny}>
                {s.ref}
              </text>
              <text
                x={BOX_X + 52}
                y={sy + ROW / 2 + 4.5}
                fill={t.ink}
                fontSize={size.label}
                fontWeight={500}
              >
                {s.title}
              </text>

              {s.untrusted && (
                <text
                  x={CANVAS - 8}
                  y={sy + ROW - 2}
                  fill={t.model}
                  fontSize={size.tiny}
                  textAnchor="end"
                  letterSpacing=".08em"
                >
                  UNTRUSTED
                </text>
              )}

              {/* fail-closed exits */}
              {s.refuses && (
                <g>
                  <line
                    x1={REF_X}
                    y1={sy + 8}
                    x2={REF_X}
                    y2={sy + ROW - 8}
                    stroke={t.refuse}
                    strokeWidth={1.5}
                  />
                  {s.refuses.map((r, j) => (
                    <text
                      key={j}
                      x={REF_X + 10}
                      y={sy + (s.refuses!.length === 1 ? ROW / 2 + 4 : 19 + j * 14)}
                      fill={t.refuse}
                      fontSize={size.small}
                    >
                      {r}
                    </text>
                  ))}
                </g>
              )}

              {/* spine */}
              {next && (
                <line
                  x1={BOX_X + 26}
                  y1={sy + ROW}
                  x2={BOX_X + 26}
                  y2={rowY[next.id]}
                  stroke={t.rule}
                  strokeWidth={1}
                  markerEnd={`url(#${arrow})`}
                />
              )}
            </g>
          );
        })}

        {/* repair loop: out of the verdict, back into preflight */}
        <path
          d={`M ${BOX_X} ${rowY[last.id] + ROW / 2}
              H ${RAIL / 2} V ${rowY[first.id] + ROW / 2} H ${BOX_X}`}
          fill="none"
          stroke={t.verified}
          strokeWidth={1}
          strokeDasharray="4 3"
          markerEnd={`url(#${loop})`}
        />
      </svg>
    </Figure>
  );
};
