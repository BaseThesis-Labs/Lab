import React from "react";

/**
 * CoverGraphic: hero art for the verified-compute post.
 *
 * The composition encodes the argument rather than illustrating it, and reads left to
 * right in three zones. On the left, marks are off-lattice and round: displaced,
 * rotated, unevenly sized, warm. In the middle stands the sandbox, one tiled
 * isometric cube. On the right the marks are square, pixel-aligned, quantised to one
 * size, and cool.
 *
 * Round to square is doing work. An unresolved value has no grid to sit on, so it is
 * drawn as a dot; a re-derived one is quantised, so it is drawn as a tile on a
 * lattice. Colour temperature carries the same split, warm for raw input and cool for
 * settled output, and the sparse citron tiles mark the cells the checker singled out.
 *
 * The cube stands where a boundary rule used to be drawn, which is the honest place
 * for it: the sandbox is the boundary. Everything to its left is untrusted input and
 * everything to its right has been through confinement. It is deliberately the only
 * still thing in the plate, so it reads as the fixed point the field passes through.
 *
 * Output leaves at the height of the sandbox and fans out from there. The first
 * columns past the cube are only as tall as its body and each one after is allowed a
 * little more, so the resolved region opens diagonally instead of starting at full
 * height, which would read as two unrelated blocks with a cube parked between them.
 *
 * Animated, a quantised scan crosses the resolved region and each mark snaps onto the
 * lattice as it passes, holds, then releases behind it. The snap is a hard cross-fade
 * between two copies of each mark rather than an interpolated transform, because a
 * jump between two exact states is what quantisation looks like where a tween would
 * slide.
 *
 * Self-contained: no external dependencies, no imports from the diagram package. The
 * palette is sampled from the cover painting and is deliberately its own, not the
 * plates', so the art stays liftable for an OG-card renderer. Pass `bg` to make the
 * ground agree with the page.
 *
 * Deterministic: all randomness is seeded and all motion is CSS on a fixed cycle, so
 * server and client render identically and there is no hydration mismatch.
 */

export type CoverTheme = "dark" | "light";

export interface CoverGraphicProps {
  theme?: CoverTheme;
  /** viewBox width. A hero reads better shorter than the 16:9 OG-card ratio. */
  width?: number;
  height?: number;
  /** Change for a different composition with the same character. */
  seed?: number;
  /** Lattice pitch in user units. Lower = denser field. */
  pitch?: number;
  /** Horizontal position of the sandbox, 0 to 1. */
  boundary?: number;
  /** Small monospace tag, centred under the field. Omit for none. */
  label?: string | false;
  /** Bottom scrim, for when title text is overlaid on the art. */
  scrim?: boolean;
  /** Run the scan. Disabled automatically under prefers-reduced-motion. */
  animate?: boolean;
  /** Seconds for one pass. */
  cycle?: number;
  /** Render a still at a fixed point in the cycle, 0 to 1. Overrides `animate`. */
  phase?: number;
  /** Ground colour. Pass the page background when the art sits inline. */
  bg?: string;
  className?: string;
  style?: React.CSSProperties;
}

/* ------------------------------------------------------------------ palette */

/** Sampled from the cover painting rather than guessed. */
const PALETTE = {
  light: {
    bg: "#F2ECE3",
    warm: "#C9714E",
    warmSoft: "#E2A681",
    cool: "#4E6067",
    coolDeep: "#22333D",
    citron: "#A8B049",
    cubeTop: "#D8CDB9",
    cubeLeft: "#948C77",
    cubeRight: "#3E4542",
    seam: "#6E6753",
    text: "#8A8172",
  },
  dark: {
    bg: "#0C1319",
    warm: "#D98262",
    warmSoft: "#E2A681",
    cool: "#7794A1",
    coolDeep: "#4E6067",
    citron: "#C2CB63",
    cubeTop: "#BDAD98",
    cubeLeft: "#827B67",
    cubeRight: "#2C332F",
    seam: "#0A0F0D",
    text: "#6C7A80",
  },
} as const;

/* ------------------------------------------------------------------- maths */

/** mulberry32: small, fast, deterministic. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Hermite ramp between two edges. */
function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

type Kind = "raw" | "tile" | "solid" | "citron";

type Mark = {
  gx: number;
  gy: number;
  s: number;
  dx: number;
  dy: number;
  rot: number;
  kind: Kind;
  op: number;
};

type Vec = { x: number; y: number };

/**
 * One isometric cube, subdivided into tiles like the painting's. Each face is a
 * parallelogram given by an origin and two edge vectors, which makes both the tile
 * grid and any single highlighted tile a matter of interpolating along those two.
 */
const cubeGeometry = (r: number) => {
  const ry = r * 0.42;
  const h = r * 1.15;
  const V = (x: number, y: number): Vec => ({ x, y });
  const back = V(0, -ry);
  const right = V(r, 0);
  const front = V(0, ry);
  const left = V(-r, 0);

  const faces = {
    top: { o: left, u: V(r, -ry), v: V(r, ry) },
    left: { o: left, u: V(r, ry), v: V(0, h) },
    right: { o: front, u: V(r, -ry), v: V(0, h) },
  };

  const poly = (f: { o: Vec; u: Vec; v: Vec }) =>
    [
      `${f.o.x},${f.o.y}`,
      `${f.o.x + f.u.x},${f.o.y + f.u.y}`,
      `${f.o.x + f.u.x + f.v.x},${f.o.y + f.u.y + f.v.y}`,
      `${f.o.x + f.v.x},${f.o.y + f.v.y}`,
    ].join(" ");

  /** The tile seams across one face. */
  const seams = (f: { o: Vec; u: Vec; v: Vec }, n: number) => {
    const d: string[] = [];
    for (let i = 1; i < n; i++) {
      const t = i / n;
      d.push(
        `M ${(f.o.x + f.u.x * t).toFixed(1)} ${(f.o.y + f.u.y * t).toFixed(1)} l ${f.v.x.toFixed(1)} ${f.v.y.toFixed(1)}`
      );
      d.push(
        `M ${(f.o.x + f.v.x * t).toFixed(1)} ${(f.o.y + f.v.y * t).toFixed(1)} l ${f.u.x.toFixed(1)} ${f.u.y.toFixed(1)}`
      );
    }
    return d.join(" ");
  };

  /** One tile of a face, for the sparse highlights. */
  const tile = (f: { o: Vec; u: Vec; v: Vec }, n: number, i: number, j: number) => {
    const p = (a: number, b: number) =>
      `${(f.o.x + (f.u.x * a) / n + (f.v.x * b) / n).toFixed(1)},${(
        f.o.y +
        (f.u.y * a) / n +
        (f.v.y * b) / n
      ).toFixed(1)}`;
    return `${p(i, j)} ${p(i + 1, j)} ${p(i + 1, j + 1)} ${p(i, j + 1)}`;
  };

  return {
    h,
    ry,
    faces,
    poly,
    seams,
    tile,
    hull: `M ${back.x},${back.y} L ${right.x},${right.y} L ${right.x},${right.y + h} L ${front.x},${front.y + h} L ${left.x},${left.y + h} L ${left.x},${left.y} Z`,
  };
};

/* --------------------------------------------------------------- component */

export const CoverGraphic: React.FC<CoverGraphicProps> = ({
  theme = "dark",
  width = 1600,
  height = 620,
  seed = 7,
  pitch = 34,
  boundary = 0.34,
  label,
  scrim = false,
  animate = true,
  cycle = 13,
  phase: still,
  bg,
  className,
  style,
}) => {
  const frozen = typeof still === "number";
  const running = animate && !frozen;
  const palette = PALETTE[theme];
  const c = { ...palette, bg: bg ?? palette.bg };
  const uid = React.useId().replace(/:/g, "");

  const cubeR = pitch * 2.9;
  /* the cleared band follows the cube, so resizing it cannot leave marks showing
     through the glass */
  const bandHalf = cubeR * 1.24;

  const { marks, cube } = React.useMemo(() => {
    const rand = rng(seed);
    const cols = Math.ceil(width / pitch);
    const rows = Math.ceil(height / pitch);
    const unit = pitch * 0.42;
    const bx = boundary;

    const horizontal = (xn: number) =>
      smoothstep(0.0, 0.16, xn) * (1 - 0.78 * smoothstep(0.86, 1.02, xn));

    /* Output leaves at the height of the sandbox and fans out from there. */
    const cubeHalf = (cubeR * (0.42 + 1.15)) / 2 / height;
    const fanFrom = (bx * width + bandHalf) / width;
    const spread = (xn: number) => {
      if (xn <= fanFrom) return 0.5;
      const t = clamp01((xn - fanFrom) / Math.max(0.001, 1 - fanFrom));
      return cubeHalf + (0.48 - cubeHalf) * Math.pow(t, 0.8);
    };
    const vertical = (yn: number, xn: number) => {
      const sp = spread(xn);
      return 1 - smoothstep(sp * 0.68, sp, Math.abs(yn - 0.5));
    };

    const out: Mark[] = [];
    for (let r = 0; r < rows; r++) {
      for (let i = 0; i < cols; i++) {
        const gx = (i + 0.5) * pitch;
        const gy = (r + 0.5) * pitch;
        const tx = gx / width;
        const ty = gy / height;

        const k = smoothstep(bx - 0.04, bx + 0.16, tx);
        const env = vertical(ty, tx) * horizontal(tx);

        const draw = 0.52 + 0.3 * k;
        if (rand() > draw * (0.06 + 0.94 * env)) continue;
        if (Math.abs(gx - bx * width) < bandHalf * 1.15) continue;

        const off = (1 - k) * pitch;
        const dx = (rand() * 2 - 1) * off * 0.42;
        const dy = (rand() * 2 - 1) * off * 0.42;
        const rot = (1 - k) * (rand() * 2 - 1) * 32;

        let kind: Kind = "raw";
        let op = (0.5 + rand() * 0.34) * (0.62 + 0.38 * env);

        if (k > 0.5) {
          const roll = rand();
          const solidP = 0.14 + 0.36 * k * k;
          if (roll < solidP) {
            kind = "solid";
            op = (0.45 + 0.5 * rand()) * (0.45 + 0.55 * env);
          } else if (roll < solidP + 0.045) {
            kind = "citron";
            op = 0.8 * (0.5 + 0.5 * env);
          } else {
            kind = "tile";
            op = (0.26 + 0.3 * rand()) * (0.4 + 0.6 * env);
          }
        }

        out.push({ gx, gy, s: unit, dx, dy, rot, kind, op });
      }
    }

    /* cy places the top face; offset by half the body so the solid sits centred */
    const cube = { cx: bx * width, cy: height * 0.5 - cubeR * 0.575, r: cubeR };
    return { marks: out, cube };
  }, [seed, width, height, pitch, boundary, bandHalf, cubeR]);

  const bxPx = boundary * width;

  /* Columns are staggered across the resolved region alone, so exactly one front
     crosses it per cycle. */
  const span = Math.max(1, width - bxPx);
  const u = (x: number) => clamp01((x - bxPx) / span);
  const OFFSET = 1.04;
  const phaseOf = (x: number) => `${(cycle * (u(x) - OFFSET)).toFixed(2)}s`;
  const localAt = (x: number) => {
    const f = ((still ?? 0) + OFFSET - u(x)) % 1;
    return f < 0 ? f + 1 : f;
  };
  const resolvedAt = (x: number) => {
    const f = localAt(x);
    return f >= 0.06 && f < 0.94;
  };

  const markOn = `on-${uid}`;
  const markOff = `off-${uid}`;
  const tick = `tick-${uid}`;

  const ticks = React.useMemo(() => {
    const out: number[] = [];
    for (let x = bxPx; x < width; x += pitch) out.push(x);
    return out;
  }, [bxPx, width, pitch]);

  const g = cubeGeometry(cube.r);
  const N = 9;
  /* a handful of tiles the checker singled out, one per visible face */
  const lit: [keyof typeof g.faces, number, number][] = [
    ["top", 5, 2],
    ["left", 2, 4],
    ["right", 6, 3],
  ];

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      className={className}
      role="img"
      aria-label="Abstract cover: warm scattered marks on the left, a tiled isometric sandbox in the middle, and cool quantised marks fanning out to the right"
      style={{ display: "block", height: "auto", ...style }}
    >
      {running && (
        <style>{`
          .${markOn} { animation: ${markOn} ${cycle}s steps(1, end) infinite; }
          @keyframes ${markOn} {
            0%, 5%    { opacity: 0 }
            6%, 93%   { opacity: var(--o) }
            94%, 100% { opacity: 0 }
          }
          .${markOff} { animation: ${markOff} ${cycle}s steps(1, end) infinite; }
          @keyframes ${markOff} {
            0%, 5%    { opacity: var(--g) }
            6%, 93%   { opacity: 0 }
            94%, 100% { opacity: var(--g) }
          }
          .${tick} { animation: ${tick} ${cycle}s linear infinite; }
          @keyframes ${tick} {
            0%   { opacity: 0 }
            4%   { opacity: .5 }
            9%   { opacity: 0 }
            100% { opacity: 0 }
          }
          @media (prefers-reduced-motion: reduce) {
            .${tick} { display: none }
            .${markOff} { opacity: 0 !important }
            .${markOn}, .${markOff} { animation: none }
            .${markOn} { opacity: var(--o) !important }
          }
        `}</style>
      )}

      <defs>
        {/* the wash: warm where the input is raw, cool where it has settled */}
        <linearGradient id={`wash-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={c.warm} stopOpacity={theme === "dark" ? 0.3 : 0.34} />
          <stop offset="14%" stopColor={c.warm} stopOpacity={theme === "dark" ? 0.24 : 0.28} />
          <stop offset="30%" stopColor={c.warmSoft} stopOpacity={theme === "dark" ? 0.15 : 0.18} />
          <stop offset="42%" stopColor={c.warmSoft} stopOpacity={0.08} />
          <stop offset="52%" stopColor={c.cool} stopOpacity={0.04} />
          <stop offset="68%" stopColor={c.cool} stopOpacity={0.11} />
          <stop offset="86%" stopColor={c.coolDeep} stopOpacity={theme === "dark" ? 0.2 : 0.18} />
          <stop offset="100%" stopColor={c.coolDeep} stopOpacity={theme === "dark" ? 0.26 : 0.22} />
        </linearGradient>

        <linearGradient id={`fade-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={c.bg} stopOpacity={0.72} />
          <stop offset="20%" stopColor={c.bg} stopOpacity={0} />
        </linearGradient>

        <linearGradient id={`scrim-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={c.bg} stopOpacity={0} />
          <stop offset="70%" stopColor={c.bg} stopOpacity={0.4} />
          <stop offset="100%" stopColor={c.bg} stopOpacity={0.88} />
        </linearGradient>

        <linearGradient id={`ftop-${uid}`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor={c.cubeTop} />
          <stop offset="100%" stopColor={c.cubeLeft} />
        </linearGradient>
        <linearGradient id={`fleft-${uid}`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0%" stopColor={c.cubeLeft} />
          <stop offset="100%" stopColor={c.cubeRight} />
        </linearGradient>
        <linearGradient id={`fright-${uid}`} x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor={c.cubeRight} />
          <stop offset="100%" stopColor={c.coolDeep} />
        </linearGradient>
      </defs>

      <rect x={0} y={0} width={width} height={height} fill={c.bg} />
      <rect x={0} y={0} width={width} height={height} fill={`url(#wash-${uid})`} />

      {/* the field. Past the sandbox each mark is drawn twice, once off-lattice as a
          dot and once aligned as a tile, and the pair cross-fades as the scan
          reaches its column. */}
      <g>
        {marks.map((m, i) => {
          const half = m.s / 2;
          const box = { x: m.gx - half, y: m.gy - half, width: m.s, height: m.s };
          const ghostOp = m.op * 0.5;

          /* unresolved values have no lattice to sit on, so they are dots */
          if (m.kind === "raw") {
            return (
              <circle
                key={i}
                cx={m.gx + m.dx}
                cy={m.gy + m.dy}
                r={half * 0.92}
                fill="none"
                stroke={c.warm}
                strokeWidth={1.4}
                opacity={m.op}
              />
            );
          }

          const vars = {
            "--o": m.op.toFixed(3),
            "--g": ghostOp.toFixed(3),
            animationDelay: phaseOf(m.gx),
          } as React.CSSProperties;

          const stroke = m.kind === "citron" ? c.citron : c.cool;
          const resolved =
            m.kind === "solid" ? (
              <rect {...box} fill={c.cool} />
            ) : m.kind === "citron" ? (
              <rect {...box} fill={c.citron} opacity={0.85} />
            ) : (
              <rect {...box} fill="none" stroke={stroke} strokeWidth={1.1} />
            );

          if (frozen) {
            return resolvedAt(m.gx) ? (
              <g key={i} opacity={m.op}>
                {resolved}
              </g>
            ) : (
              <circle
                key={i}
                cx={m.gx + m.dx}
                cy={m.gy + m.dy}
                r={half * 0.92}
                fill="none"
                stroke={c.warm}
                strokeWidth={1.1}
                opacity={ghostOp}
              />
            );
          }

          if (!running) {
            return (
              <g key={i} opacity={m.op}>
                {resolved}
              </g>
            );
          }

          return (
            <g key={i}>
              <circle
                className={markOff}
                style={vars}
                cx={m.gx + m.dx}
                cy={m.gy + m.dy}
                r={half * 0.92}
                fill="none"
                stroke={c.warm}
                strokeWidth={1.1}
                opacity={ghostOp}
              />
              <g className={markOn} style={vars} opacity={m.op}>
                {resolved}
              </g>
            </g>
          );
        })}
      </g>

      {/* the scan, as registration marks at the edges */}
      {(running || frozen) && (
        <g fill={c.cool}>
          {ticks.map((x) => {
            const mk = pitch * 0.42;
            const o = frozen
              ? (() => {
                  const f = localAt(x);
                  return f >= 0 && f < 0.09 ? 0.5 * (1 - Math.abs(f - 0.04) / 0.05) : 0;
                })()
              : 0;
            return (
              <g
                key={x}
                className={running ? tick : undefined}
                style={running ? ({ animationDelay: phaseOf(x) } as React.CSSProperties) : undefined}
                opacity={o}
              >
                <rect x={x - 1} y={0} width={2} height={mk} />
                <rect x={x - 1} y={height - mk} width={2} height={mk} />
              </g>
            );
          })}
        </g>
      )}

      {/* the sandbox: everything to its left is untrusted input, everything to its
          right has been through confinement */}
      <g transform={`translate(${cube.cx} ${cube.cy})`}>
        <polygon points={g.poly(g.faces.top)} fill={`url(#ftop-${uid})`} />
        <polygon points={g.poly(g.faces.left)} fill={`url(#fleft-${uid})`} />
        <polygon points={g.poly(g.faces.right)} fill={`url(#fright-${uid})`} />

        {lit.map(([face, i, j]) => (
          <polygon
            key={`${face}${i}${j}`}
            points={g.tile(g.faces[face], N, i, j)}
            fill={c.citron}
            opacity={face === "right" ? 0.8 : 0.62}
          />
        ))}

        {(["top", "left", "right"] as const).map((face) => (
          <path
            key={face}
            d={g.seams(g.faces[face], N)}
            fill="none"
            stroke={c.seam}
            strokeWidth={0.7}
            opacity={0.3}
          />
        ))}

        <path d={g.hull} fill="none" stroke={c.seam} strokeWidth={1} opacity={0.45} />
      </g>

      {/* left-edge fade, so the off-lattice region dissolves rather than stops */}
      <rect x={0} y={0} width={width} height={height} fill={`url(#fade-${uid})`} />

      {scrim && <rect x={0} y={0} width={width} height={height} fill={`url(#scrim-${uid})`} />}

      {label && (
        <text
          x={width / 2}
          y={height - 18}
          fill={c.text}
          fontSize={15}
          letterSpacing="0.42em"
          textAnchor="middle"
          fontFamily='ui-monospace, SFMono-Regular, "JetBrains Mono", Menlo, monospace'
        >
          {label.toUpperCase()}
        </text>
      )}
    </svg>
  );
};

export default CoverGraphic;
