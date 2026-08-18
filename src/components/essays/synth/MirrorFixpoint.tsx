import React from "react";
import { CANVAS, Figure, PlateHead, size } from "./Figure";
import { getTokens } from "./tokens";
import type { Theme } from "./tokens";
import { mirrorGeneral, mirrorWalls } from "./data";

export interface MirrorFixpointProps {
  theme?: Theme;
  n?: number;
  minWidth?: number;
  caption?: React.ReactNode;
}

const HEAD = 42;
const WALL_H = 118;
const WALL_GAP = 20;

export const MirrorFixpoint: React.FC<MirrorFixpointProps> = ({
  theme = "light",
  n,
  minWidth,
  caption,
}) => {
  const t = getTokens(theme);
  const height = HEAD + mirrorWalls.length * (WALL_H + WALL_GAP) + 26;

  return (
    <Figure
      n={n}
      theme={theme}
      minWidth={minWidth}
      caption={
        caption ?? (
          <>
            Two walls. W1 pins a region of the artifact to source by a machine-checkable
            bijection; W2 takes the least fixpoint outward from that anchor, over a
            fragment the host can re-execute. One anchor makes an arbitrarily large
            derived region verifiable without enlarging the TCB.
          </>
        )
      }
    >
      <svg
        viewBox={`0 0 ${CANVAS} ${height}`}
        width="100%"
        role="img"
        aria-label="The mirror construction: a bijection wall and a derivation fixpoint wall"
        style={{ display: "block", fontFamily: t.fontSans }}
      >
        <PlateHead t={t} title="Mirror construction" sub="anchor, then close under a re-executable fragment" />

        {mirrorWalls.map((w, i) => {
          const y = HEAD + i * (WALL_H + WALL_GAP);
          const accent = i === 0 ? t.indigo : t.verified;
          return (
            <g key={w.title}>
              <rect
                x={0}
                y={y}
                width={CANVAS}
                height={WALL_H}
                rx={8}
                fill={t.panel}
                stroke={t.rule}
                strokeWidth={1}
              />
              <text x={14} y={y + 21} fill={accent} fontSize={size.label} fontWeight={600}>
                {w.title}
              </text>
              <text x={14} y={y + 38} fill={t.muted} fontSize={size.small}>
                {w.claim}
              </text>

              {/* what it checks */}
              {w.checks.map((c, j) => {
                const cw = (CANVAS - 28 - 2 * 10) / 3;
                const cx = 14 + j * (cw + 10);
                return (
                  <g key={c}>
                    <rect
                      x={cx}
                      y={y + 50}
                      width={cw}
                      height={24}
                      rx={4}
                      fill={t.card}
                      stroke={t.hairline}
                      strokeWidth={1}
                    />
                    <text
                      x={cx + cw / 2}
                      y={y + 65}
                      fill={t.ink}
                      fontSize={size.tiny}
                      textAnchor="middle"
                    >
                      {c}
                    </text>
                  </g>
                );
              })}

              {/* what it refuses */}
              <line
                x1={14}
                y1={y + 84}
                x2={14}
                y2={y + WALL_H - 10}
                stroke={t.refuse}
                strokeWidth={1.5}
              />
              <text x={24} y={y + WALL_H - 14} fill={t.refuse} fontSize={size.small}>
                {w.refuses}
              </text>
            </g>
          );
        })}

        <text
          x={0}
          y={height - 6}
          fill={t.faint}
          fontSize={size.tiny}
        >
          {mirrorGeneral}
        </text>
      </svg>
    </Figure>
  );
};
