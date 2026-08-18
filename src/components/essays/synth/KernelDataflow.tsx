import React from "react";
import { ArrowDef, CANVAS, Figure, PlateHead, size } from "./Figure";
import { getTokens } from "./tokens";
import type { Theme } from "./tokens";
import { kernelInputs, kernelStages } from "./data";

export interface KernelDataflowProps {
  theme?: Theme;
  n?: number;
  minWidth?: number;
  caption?: React.ReactNode;
}

const HEAD = 42;
const IN_H = 40;
const STEP_H = 50;
const STEP_GAP = 24;

export const KernelDataflow: React.FC<KernelDataflowProps> = ({
  theme = "light",
  n,
  minWidth,
  caption,
}) => {
  const t = getTokens(theme);
  const uid = React.useId().replace(/:/g, "");
  const arrow = `arr-${uid}`;

  const tone = (s: (typeof kernelStages)[number]) => {
    switch (s.tone) {
      case "ok":
        return { stroke: t.verified, text: t.verified };
      case "accent":
        return { stroke: t.teal, text: t.teal };
      case "plate":
        return { stroke: t.rule, text: t.ink };
      default:
        return { stroke: t.rule, text: t.ink };
    }
  };

  const inW = (CANVAS - 2 * 12) / 3;
  const top = HEAD + IN_H + STEP_GAP;
  const height = top + kernelStages.length * (STEP_H + STEP_GAP) - STEP_GAP + 4;

  return (
    <Figure
      n={n}
      theme={theme}
      minWidth={minWidth}
      caption={
        caption ?? (
          <>
            The kernel never receives bytes from the model, only logical aliases onto a
            snapshot the host froze and digested. Everything below capture is host-side
            arithmetic, and a single declassifier is the only edge from the untrusted
            label to the trusted one.
          </>
        )
      }
    >
      <svg
        viewBox={`0 0 ${CANVAS} ${height}`}
        width="100%"
        role="img"
        aria-label="Verification kernel dataflow, from host capture through the coverage gate"
        style={{ display: "block", fontFamily: t.fontSans }}
      >
        <defs>
          <ArrowDef id={arrow} color={t.rule} />
        </defs>

        <PlateHead t={t} title="Verification kernel" sub="host-side, per turn, from the snapshot" />

        {/* inputs */}
        {kernelInputs.map((inp, i) => {
          const x = i * (inW + 12);
          return (
            <g key={inp.label}>
              <rect
                x={x}
                y={HEAD}
                width={inW}
                height={IN_H}
                rx={6}
                fill={t.plate}
                stroke={t.rule}
                strokeWidth={1}
              />
              <text x={x + 12} y={HEAD + 17} fill={t.ink} fontSize={size.small} fontWeight={500}>
                {inp.label}
              </text>
              <text x={x + 12} y={HEAD + 31} fill={t.faint} fontSize={size.tiny}>
                {inp.note}
              </text>
            </g>
          );
        })}

        {/* stages */}
        {kernelStages.map((s, i) => {
          const y = top + i * (STEP_H + STEP_GAP);
          const c = tone(s);
          return (
            <g key={s.id}>
              <line
                x1={CANVAS / 2}
                y1={y - STEP_GAP}
                x2={CANVAS / 2}
                y2={y}
                stroke={t.rule}
                strokeWidth={1}
                markerEnd={`url(#${arrow})`}
              />
              <rect
                x={0}
                y={y}
                width={CANVAS}
                height={STEP_H}
                rx={6}
                fill={t.panel}
                stroke={c.stroke}
                strokeWidth={1}
              />
              <text x={14} y={y + 20} fill={c.text} fontSize={size.label} fontWeight={600}>
                {s.title}
              </text>
              {s.note && (
                <text x={14} y={y + 36} fill={t.muted} fontSize={size.small}>
                  {s.note}
                </text>
              )}
              {s.chips &&
                s.chips.map((chip, j) => {
                  const cw = (CANVAS - 28 - 3 * 8) / 4;
                  const cx = 14 + j * (cw + 8);
                  return (
                    <g key={chip}>
                      <rect
                        x={cx}
                        y={y + 26}
                        width={cw}
                        height={17}
                        rx={4}
                        fill={t.card}
                        stroke={t.hairline}
                        strokeWidth={1}
                      />
                      <text
                        x={cx + cw / 2}
                        y={y + 38}
                        fill={t.muted}
                        fontSize={size.tiny}
                        textAnchor="middle"
                      >
                        {chip}
                      </text>
                    </g>
                  );
                })}
            </g>
          );
        })}
      </svg>
    </Figure>
  );
};
