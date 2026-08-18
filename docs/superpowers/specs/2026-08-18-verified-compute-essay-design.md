# Essay 002 — Verified Compute

**Date:** 2026-08-18
**Status:** Approved, ready for implementation plan

Port the "Verified Compute v1" post from `/Users/sidgraph/synth-max/verification_sandboxing_blog/`
into the BaseThesis site as Essay 002, at `/essays/verified-compute-v1`.

## Source material

| Item | Detail |
|---|---|
| Prose | `verified-compute-v1.md`, 8,014 words, 13 `##`, 22 `###`, 18 bullets, 4 numbered items, 5 blockquotes |
| Footnotes | 33 Pandoc-style `^[...]`, 20 of which carry a `<cite>` |
| Diagrams | `synth-arch`: 7 plates placed inline, plus `CoverGraphic`, `RefTable`, and the shared `Figure` chrome |
| Banner | `verification_sandbox_blog_asset.png`, 1122×1402 — the same dimensions as `essay1_card.png`, so it was authored for the index card's `aspect-[4/5]` slot |

The post is authored for a ~660px measure. The site's essay article is `max-w-[760px]`
less `px-10`, giving ~680px at desktop. That is inside the band the plates are drawn
for, so no plate pans on desktop, and the package's own 520px floor handles phones.

## Decisions taken

Three were settled with the user before design:

1. **Full native port.** Prose rebuilt as React against the existing `EssayLayout`
   primitives; all diagrams ported as live SVG, not rasterised.
2. **The package's light palette, unmodified.** `tokens.ts` is copied verbatim and the
   `theme` prop is left at its `"light"` default at every call site. The plates render
   as warm-paper panels inset in the dark page, exactly as `preview` shows them. No
   retheming to the site palette.
3. **The PNG is the index card; `CoverGraphic` is the essay banner.** The PNG's 4:5
   aspect is native to the card. The essay page gets the live animated cover the
   package ships for it.

Two more, taken during design:

4. **No epigraph.** `EssayLayout` offers one and Essay 001 uses it, but this post ships
   none. Inventing a pull-quote to fill the slot would be authoring rather than porting.
   The thesis line ("Execute to build, verify to trust") stays where the post puts it,
   as a `Callout` in §The approach.
5. **The five reference tables are omitted.** `data.ts` exports `tieTable`, `tierTable`,
   `exitTable`, `threatTable` and `routingTable`, but the post body never places them.
   `RefTable` is still ported so they can be added later without re-syncing the package.

## File layout

```
src/components/essays/VerifiedCompute.tsx      essay body
src/components/essays/synth/                   ported package, verbatim
  tokens.ts  types.ts  data.ts  Figure.tsx  index.ts
  ReferenceArchitecture.tsx  PipelineDiagram.tsx  ConfinementLayers.tsx
  KernelDataflow.tsx  MirrorFixpoint.tsx  EgressDecision.tsx
  VerdictBlock.tsx  RefTable.tsx  CoverGraphic.tsx
public/essays/verified_compute_v1/card.png
```

The package lives in its own `synth/` directory rather than merging into
`figures/`. `figures/` holds one-off components that import the site's shared
`theme.ts`; synth-arch is self-contained, carrying its own tokens, types and content,
and has an upstream `pack-synth-arch.sh`. Keeping the boundary intact means it can be
re-synced from source instead of hand-merged.

The flat source layout is copied as-is, so the components' existing `./data` and
`./tokens` imports resolve unchanged. Do not adopt the nested `components/*` layout
from `synth-arch.zip`, which imports `../data`.

## Metadata

Applied consistently across `EssaysIndex.tsx` and `VerifiedCompute.tsx`:

| Field | Value |
|---|---|
| `index` | `002` |
| `slug` | `verified-compute-v1` |
| `title` | Verified Compute |
| `italicized` | `['Verified']` |
| `date` | August 2026 |
| `reading` | 40 min read |
| `status` | `New` (and removed from 001) |

The frontmatter title — "Verified Compute v1: Confined Execution and Code Interface
Verification for Agent-Authored Financial Artifacts" — is four times the length of
001's and breaks the card's `text-[26px]` layout. The card description carries the
frontmatter subtitle instead.

Authors follow 001's split: handles on the essay page, none on the card.

- Card: `Siddhant Saxena · Ria Picardo · Sarthak Kapil`
- Essay: `Siddhant Saxena · @sidgraph · Ria Picardo · @picardo_ria · Sarthak Kapil · @thesisofsarthak`

## Prose mapping

| Markdown | Component |
|---|---|
| `##` / `###` | `H2` / `H3` |
| paragraph | `P`, first in document gets `dropCap` |
| `**bold**` | `Strong` |
| `*italic*` | `Em`, or `ItalicEm` where the italic is a term of art |
| `` `code` `` | `Code` |
| `> quote` | `Callout` |
| `- item` / `1. item` | `List` / `OrderedList` + `Item` — **new**, see below |
| `^[note]` | `Aside` inline, or `Ref` in a `ReferenceGroup` — see below |
| `<cite>` | `ItalicEm` inside its `Ref` |
| closing italic paragraph | `EditorsNote` |

### Shared-file change: list primitives

`EssayLayout.tsx` has no list primitive, because Essay 001 never needed one. This post
has 18 bullets and 4 numbered items. Add `List`, `OrderedList` and `Item`, styled to
match the surrounding `essay-prose` serif body — `text-ink-dim`, marker in
`text-ink-muted`, spacing consistent with the existing `p + p` rhythm.

This is the only edit to a file Essay 001 depends on, and it is purely additive.

### Footnote split

The post carries 33 footnotes holding 20 `<cite>` tags. Those are different counts —
16 footnotes carry at least one citation (some carry two or three) and 17 carry none.
Both surfaces are needed:

- **Bibliography.** All 20 `<cite>` references collect into per-section
  `ReferenceGroup`s at the foot of the essay, matching Essay 001's pattern.
- **Inline `Aside`.** Every footnote carrying argument rather than pure bibliography
  renders where the author put it. That is all 17 uncited notes plus the cited ones
  whose text reasons rather than merely attributes — the thread-clone
  `ENOSYS`-vs-`EPERM` fallback, the cgroup gap as a diagnosability choice, Coverity's
  own 30% tolerance, "no designation without authority", the arity argument about
  single-declassifier information flow.

A footnote can therefore appear in both places: its argument inline, its citation in the
bibliography. The per-footnote assignment is tabulated in the implementation plan so the
split is reviewable rather than improvised.

**Known loss.** The post is authored for Tufte-style margin sidenotes, which `preview`
renders by floating each note into the right margin. The site has no margin-note
component and the essay measure is a single centred column, so notes land inline as
`Aside` blocks instead. A faithful `SideNote` primitive is a larger addition to shared
layout code and is deliberately not in this scope; flagged for the user rather than
silently substituted.

## Figure placement

Numbering defaults in the package are already correct in document order, so the `n`
prop is omitted at every call site. `VerdictBlock` is deliberately unnumbered and sits
between plates 5 and 6.

| Section | Component |
|---|---|
| The approach, after "The model plans and narrates. The host asserts." | `ReferenceArchitecture` |
| The pipeline | `PipelineDiagram` |
| Confinement | `ConfinementLayers` |
| The verification kernel | `KernelDataflow` |
| The mirror construction | `MirrorFixpoint` |
| The verdict conjunction | `VerdictBlock` |
| Egress mediation | `EgressDecision` |

### Name collision

`Figure` is exported by both `EssayLayout.tsx` and the synth package. The synth one
stays namespaced behind `./synth` and is never re-exported from `EssayLayout`. The
essay body imports prose primitives from `./EssayLayout` and plates from `./synth`.

## Cover

`EssayMeta.cover` is typed `string` and rendered as an `<img>`. Widen it to
`string | ReactNode`: render `<img>` when the value is a string, render the node
otherwise. Essay 001 passes a string and is unaffected.

`CoverGraphic` props:

- `theme="dark"` — the cover carries its own palette sampled from the painting,
  documented as deliberately not the plates'. The light variant would put a second
  bright block directly above the first plate.
- `bg="#0A0A0A"` — matches the page ground so the block edge does not seam.
- `scrim={false}` — the scrim exists for overlaid title text, and `EssayLayout` puts
  the title above the art.
- `animate` left at its default. It self-disables under `prefers-reduced-motion`, which
  `src/styles/index.css` already forces globally.

## Routing

`App.tsx` gains one line, following the existing pattern:

```tsx
if (path === '/essays/verified-compute-v1') return <VerifiedCompute />;
```

Routing is a pathname switch with no router library. nginx already serves
`try_files $uri /index.html`, so the new path needs no server change.

## Verification

- `npm run lint` (`tsc -b --noEmit`) passes. The package typechecks strict with
  `noUnusedLocals` and `noUnusedParameters` upstream; it must stay clean under the
  site's config.
- `npm run build` succeeds.
- `npm run dev`, then confirm by eye at `/essays` and `/essays/verified-compute-v1`:
  card renders at 4:5 with the new banner; cover animates; all 7 plates render with
  warm-paper grounds and no horizontal scroll at desktop width; footnote asides and
  reference groups are in place; Essay 001 is visually unchanged.

## Out of scope

- **Deployment.** The site is currently behind the working tree — `App.tsx`, `Hero.tsx`,
  `Products.tsx`, `site.ts`, `EssaysIndex.tsx` and `NonCompositionality.tsx` all carry
  uncommitted changes, and `WhyNotLLM.tsx` is untracked despite being imported by
  `App.tsx`. Deploying is a separate decision from this port.
- **Essay 001's reading time.** It reports 38 min on the index and 32 min in the
  layout. Pre-existing inconsistency, flagged to the user, left untouched.
- **The reference tables**, per decision 5 above.
