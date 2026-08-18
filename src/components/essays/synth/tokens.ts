/**
 * Design tokens for the Synth verified-compute architecture diagrams.
 *
 * Two palettes, and `light` is the default: a warm paper ground carrying a dark,
 * saturated ink set, which is what the plates are drawn for. `dark` is the Synth
 * brand surface (obsidian / amber / phosphor teal), kept for dark blog themes.
 *
 * Colour is never decorative in these diagrams. It encodes trust state:
 *
 *   model     untrusted region (hatched)
 *   host      host-owned, trusted
 *   refuse    a fail-closed exit
 *   verified  the one branch the host re-derived for itself
 *
 * Both palettes hold their hue relationships; only the ground inverts. Every ink
 * here clears 4.5:1 against its own ground, and colour is always redundant with
 * position and label, so nothing is conveyed by hue alone.
 */

export type Theme = "dark" | "light";

export interface Tokens {
  bg: string;
  panel: string;
  card: string;
  plate: string;
  ink: string;
  muted: string;
  faint: string;
  rule: string;
  hairline: string;
  /** trust-state colours */
  model: string;
  host: string;
  refuse: string;
  verified: string;
  /** accents, used sparingly */
  amber: string;
  teal: string;
  indigo: string;
  violet: string;
  steel: string;
  /** hatch stroke for the untrusted region */
  hatch: string;
  fontSans: string;
  fontMono: string;
}

const DARK: Tokens = {
  bg: "#0A0A0F",
  panel: "#12121A",
  card: "#16161F",
  plate: "#1D1D28",
  ink: "#EDEAE3",
  muted: "#9C9CAA",
  faint: "#63636F",
  rule: "#2A2A36",
  hairline: "#22222C",
  model: "#8A877C",
  host: "#EDEAE3",
  refuse: "#E4604E",
  verified: "#2FBF87",
  amber: "#D4A847",
  teal: "#00D4AA",
  indigo: "#6E6EC8",
  violet: "#A97BD6",
  steel: "#8AA2C4",
  hatch: "#33333F",
  fontSans:
    'ui-sans-serif, -apple-system, "Segoe UI", Inter, "Helvetica Neue", Arial, sans-serif',
  fontMono:
    'ui-monospace, SFMono-Regular, "JetBrains Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace',
};

const LIGHT: Tokens = {
  /* Ground → plate → box: a three-step warm ladder. The plate is the white one,
     so a box reads as a recessed panel on it rather than a white square on white. */
  bg: "#FAF8F3",
  panel: "#FFFFFF",
  card: "#F5F2EA",
  plate: "#EDE9DD",
  ink: "#14140F",
  muted: "#4A4A43",
  faint: "#6E6B60",
  rule: "#CBC5B5",
  hairline: "#E1DCCE",
  model: "#6E6B60",
  host: "#14140F",
  refuse: "#9B2C17",
  verified: "#15603F",
  amber: "#8A5D0B",
  teal: "#0A6353",
  indigo: "#33357F",
  violet: "#64328F",
  steel: "#38537A",
  hatch: "#C6C0AE",
  fontSans:
    'ui-sans-serif, -apple-system, "Segoe UI", Inter, "Helvetica Neue", Arial, sans-serif',
  fontMono:
    'ui-monospace, SFMono-Regular, "JetBrains Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace',
};

export const getTokens = (theme: Theme = "light"): Tokens =>
  theme === "dark" ? DARK : LIGHT;

/** Font sizes in SVG user units. Diagrams are authored at ~1:1 for a 3300u canvas. */
export const typeScale = {
  boxTitle: 15.5,
  boxTitleSm: 14,
  body: 13.2,
  small: 12,
  mono: 11.8,
  laneLabel: 12.5,
  laneSub: 11.5,
} as const;

