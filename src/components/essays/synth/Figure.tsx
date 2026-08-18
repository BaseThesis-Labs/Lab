import React from "react";
import { getTokens } from "./tokens";
import type { Theme } from "./tokens";

export interface FigureProps {
  /** Figure number, e.g. 1. Omit for an unnumbered plate. */
  n?: number;
  caption?: React.ReactNode;
  theme?: Theme;
  /**
   * Minimum rendered width in px. The plates are authored to the prose measure, so
   * this only bites on a phone, where the frame scrolls rather than shrinking the
   * type into illegibility.
   */
  minWidth?: number;
  children: React.ReactNode;
}

/**
 * Plate chrome shared by every diagram: a recessed panel, and a caption below it.
 *
 * The panel is the same width as the prose it sits in. Every diagram is authored on
 * a 620-unit canvas, which is that width less this panel's padding, so a unit is a
 * pixel and nothing has to scroll sideways to be read.
 */
export const Figure: React.FC<FigureProps> = ({
  n,
  caption,
  theme = "light",
  minWidth = 520,
  children,
}) => {
  const t = getTokens(theme);
  return (
    <figure style={{ margin: "2.25rem 0", padding: 0 }}>
      <div
        style={{
          background: t.card,
          borderRadius: 12,
          padding: 20,
          overflowX: "auto",
          overflowY: "hidden",
          WebkitOverflowScrolling: "touch",
        }}
      >
        <div style={{ minWidth }}>{children}</div>
      </div>
      {caption && (
        <figcaption
          style={{
            marginTop: 13,
            fontFamily: t.fontSans,
            fontSize: 13,
            lineHeight: 1.4,
            color: t.faint,
          }}
        >
          {typeof n === "number" && (
            <strong style={{ color: t.muted, fontWeight: 600 }}>Figure {n}: </strong>
          )}
          {caption}
        </figcaption>
      )}
    </figure>
  );
};

/** Resolve a semantic tone to a stroke / fill / text triple. */
export const toneColors = (
  t: ReturnType<typeof getTokens>,
  tone: string | undefined,
  theme: Theme
) => {
  const soft = (hex: string) => (theme === "dark" ? `${hex}1A` : `${hex}16`);
  switch (tone) {
    case "ok":
      return { stroke: t.verified, fill: soft(t.verified), text: t.verified };
    case "bad":
      return { stroke: t.refuse, fill: soft(t.refuse), text: t.refuse };
    case "accent":
      return { stroke: t.teal, fill: soft(t.teal), text: t.teal };
    case "source":
      return { stroke: t.rule, fill: t.plate, text: t.ink };
    case "artifact":
      return { stroke: t.refuse, fill: "none", text: t.ink };
    case "plate":
      return { stroke: t.rule, fill: t.plate, text: t.ink };
    default:
      return { stroke: t.rule, fill: t.panel, text: t.ink };
  }
};

/* ------------------------------------------------------------------ plate kit */

/** Canvas width every plate is authored against: the prose measure less panel padding. */
export const CANVAS = 620;

/** Type sizes in SVG user units, which are CSS pixels at the authored width. */
export const size = {
  title: 12.5,
  label: 12,
  small: 11,
  tiny: 10,
} as const;

/** A plate's own heading: a name, and one line saying what the plate claims. */
export const PlateHead: React.FC<{
  t: ReturnType<typeof getTokens>;
  title: string;
  sub?: string;
  y?: number;
}> = ({ t, title, sub, y = 0 }) => (
  <g>
    <text
      x={0}
      y={y + 11}
      fill={t.ink}
      fontFamily={t.fontSans}
      fontSize={size.title}
      fontWeight={600}
    >
      {title}
    </text>
    {sub && (
      <text x={0} y={y + 28} fill={t.faint} fontFamily={t.fontSans} fontSize={size.small}>
        {sub}
      </text>
    )}
  </g>
);

/** An arrowhead definition, namespaced so several plates can share a page. */
export const ArrowDef: React.FC<{ id: string; color: string }> = ({ id, color }) => (
  <marker
    id={id}
    viewBox="0 0 8 8"
    refX={7}
    refY={4}
    markerWidth={6}
    markerHeight={6}
    orient="auto-start-reverse"
  >
    <path d="M 0 1 L 7 4 L 0 7 z" fill={color} />
  </marker>
);
