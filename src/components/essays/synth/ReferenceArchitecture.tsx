import React from "react";
import { ArrowDef, CANVAS, Figure, PlateHead, size } from "./Figure";
import { getTokens } from "./tokens";
import type { Theme } from "./tokens";
import {
  archCrossing,
  archFoot,
  archLanes,
  archReads,
  archSource,
  archVerdict,
  twoQuestions,
} from "./data";

export interface ReferenceArchitectureProps {
  theme?: Theme;
  n?: number;
  minWidth?: number;
  caption?: React.ReactNode;
}

/* The whole system in one plate, for a reader who has not read the rest yet. The
   claim it has to carry is the fork: one frozen source, read twice by two parties
   that share no state, converging on a comparison. Everything else is detail. */
const BAND_Y = 48;
const BAND_H = 40;

const SRC_Y = 108;
const SRC_H = 44;

const BUS_Y = 172;
const COL_Y = 198;
const COL_H = 100;
const COL_W = 270;

const MID = CANVAS / 2;
const RIGHT_X = CANVAS - COL_W;

const CROSS_Y = COL_Y + 60;
const VERDICT_Y = 338;
const VERDICT_H = 46;

export const ReferenceArchitecture: React.FC<ReferenceArchitectureProps> = ({
  theme = "light",
  n,
  minWidth,
  caption,
}) => {
  const t = getTokens(theme);
  const uid = React.useId().replace(/:/g, "");
  const hatch = `hatch-${uid}`;
  const arrow = `arr-${uid}`;
  const cross = `x-${uid}`;

  const height = VERDICT_Y + VERDICT_H + 24;

  const lane = (i: number) => (i === 0 ? 0 : RIGHT_X);
  const laneMid = (i: number) => lane(i) + COL_W / 2;

  return (
    <Figure
      n={n}
      theme={theme}
      minWidth={minWidth}
      caption={
        caption ?? (
          <>
            One content-addressed snapshot, read twice by two parties that share no state.
            What the producer emits crosses the trust boundary as a certificate, and the
            checker discharges it against its own read of the same snapshot. Nothing the
            producer asserts is admitted as evidence for itself.
          </>
        )
      }
    >
      <svg
        viewBox={`0 0 ${CANVAS} ${height}`}
        width="100%"
        role="img"
        aria-label="Reference architecture: one frozen source read independently by an untrusted producer and a trusted checker, converging on a verdict"
        style={{ display: "block", fontFamily: t.fontSans }}
      >
        <defs>
          <pattern
            id={hatch}
            width={6}
            height={6}
            patternTransform="rotate(45)"
            patternUnits="userSpaceOnUse"
          >
            <line x1={0} y1={0} x2={0} y2={6} stroke={t.hatch} strokeWidth={1.4} />
          </pattern>
          <ArrowDef id={arrow} color={t.rule} />
          <ArrowDef id={cross} color={t.ink} />
        </defs>

        <PlateHead
          t={t}
          title="Reference architecture"
          sub="one snapshot, read twice; the producer is not in the checker's path"
        />

        {/* the two questions, which are answered by different machinery */}
        {twoQuestions.map((q, i) => {
          const x = i * (MID + 6);
          const w = MID - 6;
          return (
            <g key={q.label}>
              <rect
                x={x}
                y={BAND_Y}
                width={w}
                height={BAND_H}
                rx={6}
                fill={t.plate}
                stroke={t.rule}
                strokeWidth={1}
              />
              <text
                x={x + 14}
                y={BAND_Y + 17}
                fill={t.ink}
                fontSize={size.tiny}
                fontWeight={600}
                letterSpacing=".08em"
              >
                {q.label.toUpperCase()}
              </text>
              <text x={x + 14} y={BAND_Y + 32} fill={t.muted} fontSize={size.small}>
                {q.question}
              </text>
            </g>
          );
        })}

        {/* the common origin */}
        <rect
          x={0}
          y={SRC_Y}
          width={CANVAS}
          height={SRC_H}
          rx={6}
          fill={t.plate}
          stroke={t.rule}
          strokeWidth={1}
        />
        <text x={14} y={SRC_Y + 19} fill={t.ink} fontSize={size.label} fontWeight={600}>
          {archSource.title}
        </text>
        <text x={14} y={SRC_Y + 34} fill={t.muted} fontSize={size.small}>
          {archSource.note}
        </text>

        {/* read twice: one stem, two drops */}
        <path
          d={`M ${MID} ${SRC_Y + SRC_H} V ${BUS_Y}`}
          stroke={t.rule}
          strokeWidth={1}
          fill="none"
        />
        <path
          d={`M ${laneMid(0)} ${BUS_Y} H ${laneMid(1)}`}
          stroke={t.rule}
          strokeWidth={1}
          fill="none"
        />
        {archLanes.map((_, i) => (
          <line
            key={i}
            x1={laneMid(i)}
            y1={BUS_Y}
            x2={laneMid(i)}
            y2={COL_Y}
            stroke={t.rule}
            strokeWidth={1}
            markerEnd={`url(#${arrow})`}
          />
        ))}
        {archReads.map((r, i) => (
          <text
            key={r}
            x={laneMid(i)}
            y={BUS_Y + 16}
            fill={t.faint}
            fontSize={size.tiny}
            textAnchor="middle"
          >
            {r}
          </text>
        ))}

        {/* the trust boundary the artifact has to cross */}
        <line
          x1={MID}
          y1={SRC_Y + SRC_H + 8}
          x2={MID}
          y2={COL_Y + COL_H + 8}
          stroke={t.refuse}
          strokeWidth={1}
          strokeDasharray="6 5"
        />

        {/* producer | checker */}
        {archLanes.map((l, i) => {
          const x = lane(i);
          const untrusted = i === 0;
          return (
            <g key={l.id}>
              <rect
                x={x}
                y={COL_Y}
                width={COL_W}
                height={COL_H}
                rx={8}
                fill={untrusted ? `url(#${hatch})` : t.panel}
                stroke={untrusted ? t.model : t.ink}
                strokeWidth={untrusted ? 1 : 1.4}
                strokeDasharray={untrusted ? "5 3" : undefined}
              />
              <text
                x={x + 14}
                y={COL_Y + 24}
                fill={t.ink}
                fontSize={size.label}
                fontWeight={600}
              >
                {l.title}
              </text>
              <text
                x={x + COL_W - 14}
                y={COL_Y + 24}
                fill={untrusted ? t.model : t.faint}
                fontSize={size.tiny}
                textAnchor="end"
                letterSpacing=".08em"
              >
                {l.tag.toUpperCase()}
              </text>
              {l.lines.map((line, j) => (
                <text
                  key={line}
                  x={x + 14}
                  y={COL_Y + 46 + j * 16}
                  fill={t.muted}
                  fontSize={size.small}
                >
                  {line}
                </text>
              ))}
            </g>
          );
        })}

        {/* what the producer hands over */}
        <line
          x1={COL_W}
          y1={CROSS_Y}
          x2={RIGHT_X}
          y2={CROSS_Y}
          stroke={t.ink}
          strokeWidth={1.4}
          markerEnd={`url(#${cross})`}
        />
        <text
          x={MID}
          y={COL_Y + COL_H + 24}
          fill={t.refuse}
          fontSize={size.tiny}
          textAnchor="middle"
        >
          {archCrossing}
        </text>

        {/* both paths meet here */}
        <line
          x1={laneMid(1)}
          y1={COL_Y + COL_H}
          x2={laneMid(1)}
          y2={VERDICT_Y}
          stroke={t.rule}
          strokeWidth={1}
          markerEnd={`url(#${arrow})`}
        />
        <rect
          x={0}
          y={VERDICT_Y}
          width={CANVAS}
          height={VERDICT_H}
          rx={6}
          fill={t.panel}
          stroke={t.verified}
          strokeWidth={1}
        />
        <text
          x={14}
          y={VERDICT_Y + 19}
          fill={t.verified}
          fontSize={size.label}
          fontWeight={600}
        >
          {archVerdict.title}
        </text>
        <text x={14} y={VERDICT_Y + 34} fill={t.muted} fontSize={size.small}>
          {archVerdict.note}
        </text>

        <text x={0} y={height - 6} fill={t.faint} fontSize={size.tiny}>
          {archFoot}
        </text>
      </svg>
    </Figure>
  );
};
