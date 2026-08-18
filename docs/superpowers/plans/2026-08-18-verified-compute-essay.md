# Essay 002 "Verified Compute" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish the "Verified Compute v1" post as Essay 002 at `/essays/verified-compute-v1`, with its diagrams as live SVG and the supplied PNG as the banner on `/essays`.

**Architecture:** The synth-arch diagram package is vendored verbatim into `src/components/essays/synth/` and left on its own light palette. The 8,014-word post is rebuilt as a single `VerifiedCompute.tsx` against the existing `EssayLayout` primitives, following the shape of Essay 001. `EssayLayout` gains list primitives and a widened `cover` type; nothing else shared is touched.

**Tech Stack:** React 18.3, TypeScript 5.6 (strict, `noUnusedLocals`, `noUnusedParameters`), Vite 5.4, Tailwind 3.4.

**Spec:** `docs/superpowers/specs/2026-08-18-verified-compute-essay-design.md`

**Source:** `/Users/sidgraph/synth-max/verification_sandboxing_blog/` — referred to below as `$SRC`. Prose is `$SRC/verified-compute-v1.md`, referred to as `the source md`.

---

## On testing

This repo has no test framework and no test script — `package.json` exposes `dev`, `build`, `preview`, `lint`. Standard TDD does not apply, and adding Vitest to a static marketing site is scope the user did not ask for.

The verification gate for every task is therefore:

```bash
npm run lint     # tsc -b --noEmit, strict
```

plus, for tasks that change rendered output, a named visual check in the browser. Where a task can be checked mechanically (a file exists, an export resolves, a string appears in the DOM), the plan says so explicitly.

**Baseline confirmed before planning:** `npx tsc -p tsconfig.app.json --noEmit` exits 0 on the current tree, and a trial copy of all 14 package files typechecked clean with zero modifications. Task 1 is genuinely a verbatim copy.

---

## File structure

| Path | Responsibility |
|---|---|
| `src/components/essays/synth/*` (14 files) | Vendored diagram package. Self-contained: own tokens, types, content. Not edited. |
| `src/components/essays/VerifiedCompute.tsx` | Essay 002 body. Prose + figure placement + bibliography. |
| `src/components/essays/EssayLayout.tsx` | **Modified.** Gains `List`/`OrderedList`/`Item`; `EssayMeta.cover` widened to `string \| ReactNode`. |
| `src/components/EssaysIndex.tsx` | **Modified.** Essay 002 card prepended. |
| `src/App.tsx` | **Modified.** One route line. |
| `public/essays/verified_compute_v1/card.png` | Banner asset. |

`VerifiedCompute.tsx` will land around 1,300 lines, comparable to `NonCompositionality.tsx` at 1,890. That matches the established pattern in this codebase: one essay, one file. Do not split it.

---

## Task 1: Vendor the synth-arch package

**Files:**
- Create: `src/components/essays/synth/` — 14 files copied from `$SRC`

- [ ] **Step 1: Copy the package**

Copy the flat layout, not the nested one from `synth-arch.zip`. The flat files import `./data` and `./tokens`; the zipped ones import `../data` and will not resolve here.

```bash
SRC=/Users/sidgraph/synth-max/verification_sandboxing_blog
DST=src/components/essays/synth
mkdir -p "$DST"
for f in tokens.ts types.ts data.ts Figure.tsx index.ts \
         ReferenceArchitecture.tsx PipelineDiagram.tsx ConfinementLayers.tsx \
         KernelDataflow.tsx MirrorFixpoint.tsx EgressDecision.tsx \
         VerdictBlock.tsx RefTable.tsx CoverGraphic.tsx; do
  cp "$SRC/$f" "$DST/$f"
done
ls "$DST" | wc -l
```

Expected: `14`

- [ ] **Step 2: Do not modify any copied file**

No retheming, no import rewrites, no prettier pass. The package is on its own light palette by user decision, and staying byte-identical to upstream is what lets it be re-synced later via `$SRC/pack-synth-arch.sh`.

Confirm no drift:

```bash
diff -r --brief /Users/sidgraph/synth-max/verification_sandboxing_blog src/components/essays/synth \
  --exclude=preview --exclude=node_modules --exclude='*.zip' --exclude='*.sh' \
  --exclude='*.md' --exclude='*.png' --exclude=tsconfig.json
```

Expected: no output.

- [ ] **Step 3: Typecheck**

Run: `npm run lint`
Expected: exits 0, no output. (Verified during planning — the package is clean under this repo's config. `moduleResolution: "bundler"` implies `allowSyntheticDefaultImports`, so the package's `import React from "react"` resolves without adding `esModuleInterop`.)

- [ ] **Step 4: Commit**

```bash
git add src/components/essays/synth
git commit -m "feat(essays): vendor synth-arch diagram package for essay 002"
```

---

## Task 2: Add the banner asset

**Files:**
- Create: `public/essays/verified_compute_v1/card.png`

- [ ] **Step 1: Copy the PNG**

```bash
mkdir -p public/essays/verified_compute_v1
cp /Users/sidgraph/synth-max/verification_sandboxing_blog/verification_sandbox_blog_asset.png \
   public/essays/verified_compute_v1/card.png
sips -g pixelWidth -g pixelHeight public/essays/verified_compute_v1/card.png
```

Expected: `pixelWidth: 1122`, `pixelHeight: 1402` — 4:5, native to the index card's `aspect-[4/5]` slot.

- [ ] **Step 2: Commit**

```bash
git add public/essays/verified_compute_v1
git commit -m "feat(essays): add verified-compute banner asset"
```

---

## Task 3: Extend EssayLayout

Two additive changes. Both are used by Essay 002 and neither alters Essay 001's rendering.

**Files:**
- Modify: `src/components/essays/EssayLayout.tsx`

- [ ] **Step 1: Widen the cover type**

`EssayMeta.cover` is currently `string` and rendered as an `<img>`. Essay 002 passes the `CoverGraphic` component instead.

Change the type (around line 13):

```tsx
  cover: string | ReactNode;
```

and the render block in the header (around line 69) from the bare `<img>` to:

```tsx
            <figure className="mt-12 overflow-hidden border border-ink-border">
              {typeof meta.cover === 'string' ? (
                <img
                  src={meta.cover}
                  alt={meta.coverAlt ?? ''}
                  className="block h-auto w-full"
                  loading="eager"
                />
              ) : (
                meta.cover
              )}
            </figure>
```

- [ ] **Step 2: Add list primitives**

Append beside the other primitives. Styling matches the surrounding `essay-prose` serif body: markers in `text-ink-muted`, body in `text-ink-dim`, top margin consistent with the existing `p + p` rhythm of `1.4em`.

```tsx
export function List({ children }: { children: ReactNode }) {
  return (
    <ul className="mt-6 list-disc space-y-2.5 pl-6 marker:text-ink-muted">
      {children}
    </ul>
  );
}

export function OrderedList({ children }: { children: ReactNode }) {
  return (
    <ol className="mt-6 list-decimal space-y-2.5 pl-6 marker:font-mono marker:text-[13px] marker:text-ink-muted">
      {children}
    </ol>
  );
}

export function Item({ children }: { children: ReactNode }) {
  return <li className="pl-1 leading-[1.7]">{children}</li>;
}
```

- [ ] **Step 3: Typecheck**

Run: `npm run lint`
Expected: exits 0.

- [ ] **Step 4: Confirm Essay 001 is unaffected**

Run `npm run dev`, open `/essays/non-compositionality-of-intelligence`.
Expected: cover image still renders (it passes a string, so it takes the `<img>` branch); page otherwise identical.

- [ ] **Step 5: Commit**

```bash
git add src/components/essays/EssayLayout.tsx
git commit -m "feat(essays): add list primitives and node-capable cover to EssayLayout"
```

---

## Task 4: Scaffold the essay and wire the route

Get an empty-but-real page on screen before porting 8,000 words into it, so any layout problem surfaces now rather than at the end.

**Files:**
- Create: `src/components/essays/VerifiedCompute.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create the essay shell**

```tsx
import {
  Aside,
  Callout,
  Code,
  EditorsNote,
  Em,
  EssayLayout,
  H2,
  H3,
  ItalicEm,
  Item,
  List,
  OrderedList,
  P,
  Ref,
  ReferenceGroup,
  Strong,
} from './EssayLayout';
import { CoverGraphic } from './synth/CoverGraphic';
import { ConfinementLayers } from './synth/ConfinementLayers';
import { EgressDecision } from './synth/EgressDecision';
import { KernelDataflow } from './synth/KernelDataflow';
import { MirrorFixpoint } from './synth/MirrorFixpoint';
import { PipelineDiagram } from './synth/PipelineDiagram';
import { ReferenceArchitecture } from './synth/ReferenceArchitecture';
import { VerdictBlock } from './synth/VerdictBlock';

export function VerifiedCompute() {
  return (
    <EssayLayout
      meta={{
        index: '002',
        title: 'Verified Compute',
        italicized: ['Verified'],
        authors:
          'Siddhant Saxena · @sidgraph · Ria Picardo · @picardo_ria · Sarthak Kapil · @thesisofsarthak',
        date: 'August 2026',
        reading: '40 min read',
        cover: <CoverGraphic theme="dark" bg="#0A0A0A" scrim={false} />,
        coverAlt:
          'A field of warm off-lattice dots crossing an isometric cube and resolving into cool quantised tiles.',
      }}
    >
      <P dropCap>Placeholder — replaced in Task 5.</P>
    </EssayLayout>
  );
}
```

**Two things about those imports.**

The import block above is the finished state, shown here so later tasks have one place to look. Do not paste it wholesale in Task 4: `noUnusedLocals` is on, so an import with no use yet is a build error. Start with only `EssayLayout`, `P` and `CoverGraphic`, and add each remaining name in the task that first uses it.

Plates are imported from their own files (`./synth/PipelineDiagram`), not from the barrel `./synth`. The barrel re-exports a `Figure` that collides with `EssayLayout`'s own `Figure`; importing by path keeps the two apart without renaming anything in the vendored package.

- [ ] **Step 2: Add the route**

In `src/App.tsx`, add the import beside the existing essay import:

```tsx
import { VerifiedCompute } from './components/essays/VerifiedCompute';
```

and the route directly after the Essay 001 route (currently lines 38-39):

```tsx
  if (path === '/essays/verified-compute-v1') return <VerifiedCompute />;
```

No server change is needed: nginx already serves `try_files $uri /index.html`.

- [ ] **Step 3: Typecheck and view**

Run: `npm run lint` — expected: exits 0.
Run `npm run dev`, open `/essays/verified-compute-v1`.

Expected: title "Verified Compute" with "Verified" in accent serif italic; byline with all three authors; the animated cover field rendering edge-to-edge inside its border with no seam against the page ground; one placeholder paragraph.

- [ ] **Step 4: Commit**

```bash
git add src/components/essays/VerifiedCompute.tsx src/App.tsx
git commit -m "feat(essays): scaffold verified-compute essay and route"
```

---

## Tasks 5-12: Port the prose

These eight tasks share one method, stated once here. Each task replaces its predecessor's trailing placeholder with real content and appends the next placeholder, so the page is viewable at every step.

**Why these tasks cite line ranges instead of quoting the JSX.** Everywhere else this plan shows complete code. Here the "code" is 8,014 words of the user's own prose, already written and under version control at a known path. Reproducing it in the plan would duplicate the entire deliverable, and any divergence between the two copies would be a silent corruption of the author's text. So each task names an exact source range, and the rules and worked example below define the transformation completely. The source md is the content of record; read it, don't reconstruct it.

### Conversion rules

| Source md | Component |
|---|---|
| `## Heading` | `<H2>Heading</H2>` |
| `### Heading` | `<H3>Heading</H3>` |
| paragraph | `<P>` — the very first in the essay takes `dropCap` |
| `**bold**` | `<Strong>` |
| `*italic*` | `<Em>`, or `<ItalicEm>` where the italic marks a term of art |
| `` `code` `` | `<Code>` |
| `> quote` | `<Callout>` |
| `- item` | `<List><Item>` |
| `1. item` | `<OrderedList><Item>` |
| `^[note]` | `<Aside>` at the point of use — see the footnote table |
| `<cite>W</cite>` | `<ItalicEm>W</ItalicEm>` inside its `<Ref>` in Task 13 |
| `<Component />` | the imported plate, `n` prop omitted |

Typographic details: the source uses straight quotes and `'` apostrophes; convert to curly quotes (`"` `"` `'`) to match Essay 001, which uses them throughout. Preserve `₹`, `→`, `×` as-is. Escape `{` and `}` in JSX text.

### Worked example

Source md lines 173-181:

```markdown
### One-sided failure

Every parser and gate in the verification path is written so that failure biases toward refusal.
The formula evaluator refuses an unrecognised function rather than guessing. The money parser
refuses a locale-ambiguous string rather than picking a magnitude.^[Tolerance comparisons are
written the same way round: as a *negated* "within tolerance" test rather than a positive "over
tolerance" one, so that a `NaN`, which defeats every ordinary comparison, **fails closed**
instead of sliding through.]
```

Becomes:

```tsx
<H3>One-sided failure</H3>

<P>
  Every parser and gate in the verification path is written so that failure
  biases toward refusal. The formula evaluator refuses an unrecognised
  function rather than guessing. The money parser refuses a locale-ambiguous
  string rather than picking a magnitude.
</P>

<Aside>
  Tolerance comparisons are written the same way round: as a{' '}
  <Em>negated</Em> “within tolerance” test rather than a positive “over
  tolerance” one, so that a <Code>NaN</Code>, which defeats every ordinary
  comparison, <Strong>fails closed</Strong> instead of sliding through.
</Aside>
```

### Footnote placement

29 of the 33 footnotes render as an inline `<Aside>` immediately after the paragraph containing their marker. Four are pure bibliography and are **not** rendered inline — they appear only in Task 13's reference groups, because a standalone `Aside` containing nothing but a citation is noise in the body.

| Inline `Aside` | Bibliography only |
|---|---|
| 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 24, 25, 26, 27, 28, 31, 32, 33 | 21 (Necula), 23 (Wadler & Findler), 29 (Hulsebos / Zhang / Suhara), 30 (Abraham & Erwig) |

Footnotes are numbered by order of appearance in the source md. Recover any one with:

```bash
grep -n '\^\[' /Users/sidgraph/synth-max/verification_sandboxing_blog/verified-compute-v1.md
```

Where a footnote carries both argument and a citation (2, 4, 5, 7, 9, 14, 16, 19, 20, 25, 26, 33), the argument goes inline and the citation **also** appears in Task 13. Rendering the work's name inline as `<ItalicEm>` is correct and expected.

### Per-task ranges

Each task: convert the range, run `npm run lint`, view the section in the browser, commit with `feat(essays): port <section> of verified-compute`.

- [ ] **Task 5** — md lines 14-94: opening (no heading), `## The failure mode`, `## Rejected approaches`. First `<P>` takes `dropCap`. Footnote 1. The `> A number that is wrong…` blockquote at line 57 becomes `<Callout>`.

- [ ] **Task 6** — md lines 95-203: `## The approach`, `<ReferenceArchitecture />` at 122, `### Prior art`, `### The inversion`, `### One-sided failure`. Footnotes 2-7. Two blockquotes: the `> **Execute to build, verify to trust.**` pull-quote at 99 becomes `<Callout>`. The numbered list at 195-199 (the four things carrying the guarantee) becomes `<OrderedList>`.

- [ ] **Task 7** — md lines 204-334: `## The pipeline` with `<PipelineDiagram />` at 211, `## Confinement` with `<ConfinementLayers />` at 249, `### Source staging`, `### The artifact return path`, `### Two confused deputies`. Footnotes 8-16.

- [ ] **Task 8** — md lines 335-459: `## The verification kernel` with `<KernelDataflow />` at 341, and `### Snapshot capture`, `### Declassification`, `### The decidable fragment`, `### Strict-decimal arithmetic`, `### The coverage predicate`. Footnotes 17-22. Three bulleted lists become `<List>`: the what/who/where/when release questions (386-390), the three fail-closed ways (420-424), and the four coverage consequences (443-450).

- [ ] **Task 9** — md lines 460-566: `## The mirror construction` with `<MirrorFixpoint />` at 465, `## The verdict conjunction` with `<VerdictBlock />` at 496, `### The unconditional tier`, `### Severity by fixability`, `### Consistency versus coverage`. Footnotes 23-24. The two-item balance/trial-balance list at 522-526 becomes `<List>`.

- [ ] **Task 10** — md lines 567-605: `## Egress mediation` with `<EgressDecision />` at 569, and `## Evidence without authority`. No footnotes in range.

- [ ] **Task 11** — md lines 606-800: `## Mistakes and open problems` and its eight `###` subsections. Footnotes 25-33. The tier map at 703-712 becomes `<List>`. This is the longest task; the eight subsections are independent, so commit after each pair if it helps.

- [ ] **Task 12** — md lines 801-854: `## What's worth copying`, `## Where this leaves us`, and the closing italic paragraph at 852-854, which becomes `<EditorsNote>` rather than `<P>`. Remove the trailing placeholder paragraph.

---

## Task 13: Bibliography

**Files:**
- Modify: `src/components/essays/VerifiedCompute.tsx`

- [ ] **Step 1: Add reference groups**

Append after the final prose section and before `<EditorsNote>`, following Essay 001's pattern of `<ReferenceGroup title="…">` holding `<Ref>` children. All 20 `<cite>` tags across the 16 citation-bearing footnotes appear exactly once. Group by the argument each supports, not by author:

| Group title | Citations |
|---|---|
| Certifying algorithms and translation validation | Blum & Kannan 1995; McConnell, Mehlhorn, Näher & Schweitzer 2011; Leroy 2009; Pnueli, Siegel & Singerman 1998; Necula 1997 |
| Code actions and agent execution | Wang et al. ICML 2024 |
| Soundness, soundiness, and false-positive budgets | Livshits et al. CACM 2015; Bessey et al. CACM 2010; Sadowski et al. ICSE-SEIP 2015 |
| Confinement and capability discipline | Lampson CACM 1973; Hardy SIGOPS 1988; Miller, Yee & Shapiro 2003; Agache et al. NSDI 2020 |
| Information flow and declassification | Sabelfeld & Myers 2003; Sabelfeld & Sands CSFW 2005 |
| Blame and semantic typing of data | Wadler & Findler ESOP 2009; Hulsebos et al. KDD 2019; Zhang et al. PVLDB 2020; Suhara et al. SIGMOD 2022; Abraham & Erwig JVLC 2009 |

Recover exact wording:

```bash
grep -o '<cite>[^<]*</cite>' /Users/sidgraph/synth-max/verification_sandboxing_blog/verified-compute-v1.md
```

Each `<Ref>` carries the work title in `<ItalicEm>` and the venue in plain text, matching Essay 001.

- [ ] **Step 2: Verify count**

Every one of the 20 citations appears exactly once. Cross-check against the `grep -o` output above; the counts must match.

- [ ] **Step 3: Typecheck and commit**

Run: `npm run lint` — expected: exits 0.

```bash
git add src/components/essays/VerifiedCompute.tsx
git commit -m "feat(essays): add verified-compute bibliography"
```

---

## Task 14: Index card

**Files:**
- Modify: `src/components/EssaysIndex.tsx`

- [ ] **Step 1: Prepend essay 002 and demote 001's badge**

Add as the first element of the `essays` array (currently line 17), and delete `status: 'New'` from the 001 object so only the newest essay carries the badge:

```tsx
  {
    slug: 'verified-compute-v1',
    index: '002',
    title: 'Verified Compute',
    italicized: ['Verified'],
    description:
      'A small trusted checker re-derives every figure from source, and counts what the model never declared as a failure rather than a gap — the sandbox, the verification kernel, and the eight things we got wrong on the way.',
    authors: 'Siddhant Saxena · Ria Picardo · Sarthak Kapil',
    date: 'August 2026',
    reading: '40 min read',
    card: '/essays/verified_compute_v1/card.png',
    status: 'New',
  },
```

- [ ] **Step 2: Typecheck and view**

Run: `npm run lint` — expected: exits 0.
Open `/essays`.

Expected: two cards in the grid, Verified Compute first, carrying the supplied banner at 4:5 with no letterboxing or crop; `E.002` and the `New` dot in the corner; 001 present with no `New` badge; card title on two lines at desktop.

- [ ] **Step 3: Commit**

```bash
git add src/components/EssaysIndex.tsx
git commit -m "feat(essays): add verified-compute to essays index"
```

---

## Task 15: Full verification

**Files:** none modified — this task only checks.

- [ ] **Step 1: Typecheck and build**

```bash
npm run lint
npm run build
```

Expected: both exit 0. `dist/essays/verified_compute_v1/card.png` exists afterwards.

- [ ] **Step 2: Visual pass**

Run `npm run dev` and confirm, at a desktop width and again at 390px:

1. `/essays` — banner card renders 4:5, uncropped.
2. `/essays/verified-compute-v1` — cover animates; no seam between the cover's ground and the page.
3. All 7 plates render on warm-paper grounds, in order: reference architecture, pipeline, confinement, kernel, mirror, verdict, egress.
4. No plate scrolls horizontally at desktop. At 390px, plates pan inside their own frame and the page body does **not** scroll sideways.
5. Figure captions read "Figure 1" through "Figure 6", with the verdict block unnumbered between 5 and 6.
6. Lists, asides, callouts and the bibliography all render; no raw `^[`, `<cite>`, `**` or `` ` `` anywhere in the page text.
7. `/essays/non-compositionality-of-intelligence` is unchanged.

- [ ] **Step 3: Check for leaked markdown**

```bash
grep -nE '\^\[|<cite>|\*\*' src/components/essays/VerifiedCompute.tsx
```

Expected: no output. Any hit is unconverted markdown.

- [ ] **Step 4: Confirm the package was not modified**

```bash
diff -r --brief /Users/sidgraph/synth-max/verification_sandboxing_blog src/components/essays/synth \
  --exclude=preview --exclude=node_modules --exclude='*.zip' --exclude='*.sh' \
  --exclude='*.md' --exclude='*.png' --exclude=tsconfig.json
```

Expected: no output.

---

## Out of scope

- **Deploying.** The live site is already behind this working tree, which carries six unrelated modified files and an untracked `WhyNotLLM.tsx` that `App.tsx` imports. Deployment is a separate decision, and the runbook lives in the deploy memory.
- **A `SideNote` primitive.** The post is authored for Tufte margin notes; the site has no margin column, so notes land inline as `Aside`. Flagged in the spec.
- **The five `RefTable` specs** in `data.ts`, which the post body never places. `RefTable` is vendored so they can be added later.
- **Essay 001's reading-time mismatch** (38 min on the index, 32 min in the layout). Pre-existing, flagged, untouched.
