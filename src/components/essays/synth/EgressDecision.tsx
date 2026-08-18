import React from "react";
import { ArrowDef, CANVAS, Figure, PlateHead, size } from "./Figure";
import { getTokens } from "./tokens";
import type { Theme } from "./tokens";
import { egressAuthority, egressBranches } from "./data";

export interface EgressDecisionProps {
  theme?: Theme;
  n?: number;
  minWidth?: number;
  caption?: React.ReactNode;
}

const HEAD = 42;
const NODE_H = 34;
const BRANCH_H = 40;
const BRANCH_GAP = 12;
const STEM = 22;

export const EgressDecision: React.FC<EgressDecisionProps> = ({
  theme = "light",
  n,
  minWidth,
  caption,
}) => {
  const t = getTokens(theme);
  const uid = React.useId().replace(/:/g, "");
  const arrow = `arr-${uid}`;

  const tone = (k: string) =>
    k === "ok" ? t.verified : k === "bad" ? t.refuse : t.amber;

  const branchX = 132;
  const branchTop = HEAD + NODE_H + STEM;
  const height =
    branchTop + egressBranches.length * (BRANCH_H + BRANCH_GAP) + 30;

  return (
    <Figure
      n={n}
      theme={theme}
      minWidth={minWidth}
      caption={
        caption ?? (
          <>
            Three exits, one of them the default. What matters is not the branching but
            where the authority to take a branch is held: an in-memory capability set the
            gate populated this turn, never the durable record of the same fact.
          </>
        )
      }
    >
      <svg
        viewBox={`0 0 ${CANVAS} ${height}`}
        width="100%"
        role="img"
        aria-label="The egress decision: verified, labelled-unverified release, or quarantine"
        style={{ display: "block", fontFamily: t.fontSans }}
      >
        <defs>
          <ArrowDef id={arrow} color={t.rule} />
        </defs>

        <PlateHead t={t} title="Egress mediation" sub="release decision, and where authority is held" />

        {/* the verdict node */}
        <rect
          x={0}
          y={HEAD}
          width={branchX - 24}
          height={NODE_H}
          rx={6}
          fill={t.plate}
          stroke={t.rule}
          strokeWidth={1}
        />
        <text
          x={(branchX - 24) / 2}
          y={HEAD + 21}
          fill={t.ink}
          fontSize={size.label}
          fontWeight={600}
          textAnchor="middle"
        >
          verdict
        </text>

        {egressBranches.map((b, i) => {
          const y = branchTop + i * (BRANCH_H + BRANCH_GAP);
          const c = tone(b.tone);
          const stemX = (branchX - 24) / 2;
          return (
            <g key={b.id}>
              {/* elbow from the node down and across */}
              <path
                d={`M ${stemX} ${HEAD + NODE_H} V ${y + BRANCH_H / 2} H ${branchX}`}
                fill="none"
                stroke={t.rule}
                strokeWidth={1}
                markerEnd={`url(#${arrow})`}
              />
              <text
                x={stemX + 8}
                y={y + BRANCH_H / 2 - 6}
                fill={c}
                fontSize={size.small}
                fontWeight={600}
              >
                {b.verdict}
              </text>

              <rect
                x={branchX + 8}
                y={y}
                width={CANVAS - branchX - 8}
                height={BRANCH_H}
                rx={6}
                fill={t.panel}
                stroke={c}
                strokeWidth={1}
              />
              <text
                x={branchX + 22}
                y={y + BRANCH_H / 2 + 4}
                fill={t.ink}
                fontSize={size.small}
              >
                {b.outcome}
              </text>
            </g>
          );
        })}

        {/* where authority lives */}
        <line
          x1={0}
          y1={height - 24}
          x2={CANVAS}
          y2={height - 24}
          stroke={t.hairline}
          strokeWidth={1}
        />
        <text x={0} y={height - 8} fill={t.faint} fontSize={size.tiny}>
          {egressAuthority}
        </text>
      </svg>
    </Figure>
  );
};
