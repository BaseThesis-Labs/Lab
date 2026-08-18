/**
 * All architecture content, separated from rendering.
 *
 * Terminology rule: use the conventional term of art wherever one exists, and the
 * public interface name wherever the mechanism is a public interface. seccomp-bpf,
 * CLONE_NEWNET, RLIMIT_AS, openat2 and O_NOFOLLOW are documented kernel surface and
 * name themselves precisely; declassifier, obligation, fixpoint, bijection, TCB and
 * vacuous truth are load-bearing terms from the information-flow, verification and
 * proof-carrying-code literature. Descriptive English in their place is a loss of
 * precision, not a gain in accessibility.
 *
 * Still excluded: our own function names, error classes and environment variables.
 * Those are private identifiers, they date immediately, and they name nothing a
 * reader can carry to another system.
 *
 * The plates are captioned and sit inside prose that makes the same argument at
 * length, so the text here is labelling, not exposition.
 */

import type {
  ArchLane,
  Boundary,
  ConfinementRing,
  EgressBranch,
  KernelStage,
  MirrorWall,
  Stage,
  TableSpec,
} from "./types";

/* ---------------------------------------------------- reference architecture */

export const twoQuestions = [
  { label: "confinement", question: "bounds the blast radius of arbitrary execution" },
  { label: "verification", question: "bounds the epistemic status of the result" },
];

export const archSource = {
  title: "source snapshot",
  note: "frozen pre-exec, content-addressed by a host-computed digest",
};

/** What each half does with the snapshot, labelled on the fork. */
export const archReads = ["ro bind mount", "independent host read"];

export const archLanes: ArchLane[] = [
  {
    id: "producer",
    title: "producer",
    tag: "untrusted",
    lines: ["language model + emitted program", "stochastic, unverifiable by construction"],
  },
  {
    id: "checker",
    title: "checker",
    tag: "TCB",
    lines: ["re-derives each value from the snapshot", "refuses outside its decidable fragment"],
  },
];

export const archCrossing = "artifact + certificate cross here: a claim, not evidence";

export const archVerdict = {
  title: "verdict",
  note: "agreement \u21d2 DERIVED \u00b7 no independent re-derivation \u21d2 refusal",
};

export const archFoot =
  "Checker defects are one-sided: over-quarantine, never fabrication.";

/* ------------------------------------------------------------------ pipeline */

export const stages: Stage[] = [
  { id: "admission", ref: "\u00a72", title: "Admission control" },
  {
    id: "preflight",
    ref: "\u00a73.1",
    title: "Preflight \u00b7 taint",
    refuses: ["declared output path never written"],
  },
  {
    id: "staging",
    ref: "\u00a73.2",
    title: "Source staging",
    refuses: ["path escapes read-root \u21d2 0 bytes staged"],
  },
  {
    id: "build",
    ref: "\u00a73.3",
    title: "Sandboxed exec",
    untrusted: true,
    refuses: ["seccomp install fails \u21d2 no exec", "wall-clock timeout \u21d2 kill, no retry"],
  },
  {
    id: "capture",
    ref: "\u00a74",
    title: "Artifact capture",
    refuses: ["target absent", "unsafe resolve \u21d2 0 bytes read"],
  },
  {
    id: "structural",
    ref: "\u00a75",
    title: "Structural invariants",
    refuses: ["declared invariant unmet"],
  },
  {
    id: "kernel",
    ref: "\u00a76",
    title: "Value kernel",
    refuses: ["written but untied", "outside the decidable fragment"],
  },
  {
    id: "tiers",
    ref: "\u00a77",
    title: "Predicate tiers",
    refuses: ["tier failure \u21d2 cell uncovered"],
  },
  { id: "verdict", ref: "\u00a78", title: "Verdict conjunction" },
  {
    id: "egress",
    ref: "\u00a79",
    title: "Egress mediation",
    refuses: ["refuse \u21d2 quarantine"],
  },
];

export const boundaries: Boundary[] = [
  { beforeStage: "build", label: "sandbox entry", note: "model code + ro snapshot in" },
  { beforeStage: "capture", label: "sandbox exit", note: "bytes out, treated as hostile input" },
  { beforeStage: "egress", label: "egress", note: "verdict mediates release" },
];

export const repairLoop = "bounded repair \u00d73 \u00b7 inputs re-read from snapshot";

/* --------------------------------------------------------------- confinement */

export const confinementRings: ConfinementRing[] = [
  { label: "host", note: "gateway process" },
  { label: "cgroup v2 scope", note: "memory.max \u00b7 pids.max" },
  { label: "namespaces", note: "NET \u00b7 USER \u00b7 PID \u00b7 IPC \u00b7 UTS" },
  { label: "mount ns", note: "3 binds: ro, ro, rw" },
  { label: "seccomp-bpf", note: "default-deny allow-list" },
  { label: "interpreter", note: "sealed \u00b7 startup hook" },
];

export const confinementCore = {
  label: "model-authored build code",
  note: "untrusted",
};

/** Called out beside the rings, because these are the ones that carry the guarantee. */
export const confinementKeyed = [
  "empty CLONE_NEWNET: no egress device exists to misconfigure",
  "seccomp install failure \u21d2 spawn refused; the filter is mandatory",
  "RLIMIT_AS set beneath memory.max: OOM raises catchable, not SIGKILL",
];

/* -------------------------------------------------------------------- kernel */

export const kernelInputs = [
  { label: "source snapshot", note: "content-addressed" },
  { label: "tie declarations", note: "untrusted certificate" },
  { label: "artifact image", note: "fd-anchored copy" },
];

export const kernelStages: KernelStage[] = [
  {
    id: "capture",
    title: "capture",
    note: "dual-pass grid, keyed by host digest \u00b7 uncached \u21d2 \u22a5, never 0",
    tone: "plate",
  },
  {
    id: "gates",
    title: "tie predicates",
    chips: ["alias \u21a6 digest", "row re-selection", "re-derivation", "partition conservation"],
  },
  {
    id: "declassify",
    title: "declassifier",
    note: "sole, host-side, append-only \u21d2 DERIVED | ASSERTED_BY_SOURCE",
    tone: "accent",
  },
  {
    id: "universe",
    title: "obligation universe U",
    note: "host-enumerated: every value-bearing cell, every sheet",
    tone: "plate",
  },
  {
    id: "coverage",
    title: "coverage predicate",
    note: "uncovered \u2260 \u2205 \u21d2 fail \u00b7 U = \u2205 \u21d2 fail, non-vacuously",
    tone: "ok",
  },
];

/* -------------------------------------------------------------------- mirror */

export const mirrorWalls: MirrorWall[] = [
  {
    title: "W1 \u00b7 anchor",
    claim: "the mirror region is a key-identity bijection onto the source column",
    checks: ["|rows| equal", "keys set-equal both ways", "\u2200 key: to the paisa"],
    refuses: "uncached \u00b7 non-money \u00b7 blank or duplicate key",
  },
  {
    title: "W2 \u00b7 derivation closure",
    claim: "least fixpoint over the decidable fragment, seeded at the anchor",
    checks: ["+ \u2212 \u00d7 \u00f7", "SUM MIN MAX ABS", "re-derived operands only"],
    refuses: "outside the fragment \u21d2 uncovered, and retained in U",
  },
];

export const mirrorGeneral =
  "Pin one region to source by a machine-checkable bijection, then admit only derivations in a fragment the host can re-execute.";

/* -------------------------------------------------------------------- egress */

export const egressBranches: EgressBranch[] = [
  {
    id: "verified",
    verdict: "VERIFIED",
    outcome: "durable workspace, content-addressed",
    tone: "ok",
  },
  {
    id: "unverified",
    verdict: "UNVERIFIED",
    outcome: "two-key release: call \u2227 profile, labelled",
    tone: "accent",
  },
  { id: "quarantine", verdict: "OTHERWISE", outcome: "quarantine", tone: "bad" },
];

export const egressAuthority =
  "Authority is the in-memory capability set for this turn. The durable record is never consulted: it is model-writable, and a record is not a capability.";

/* ------------------------------------------------------------------- verdict */

export const verdictListing = {
  title: "Verdict conjunction",
  sub: "computed in-process, this turn, over freshly re-derived ties",
  head: "verified =",
  terms: [
    { term: "coverage(U) = 1", note: "value kernel over the host-enumerated U" },
    { term: "capture refusals = \u2205", note: "no unsafe resolve, no unread byte" },
    { term: "face cells \u2286 formulas", note: "no hardcoded literals" },
    { term: "\u2200 tie: concept tuple total", note: "seven fields, every tie" },
    { term: "declared identities recompute", note: "link chain \u00b7 TB coverage" },
    { term: "link structure preserved", note: "off by default" },
    { term: "declared contract discharged", note: "inert when undeclared" },
    { term: "statements balance", note: "no declaration needed", always: true },
  ],
  note:
    "Computed in-process, this turn, and written to disk only for display, so a forged verified flag on disk authorises nothing. Each conjunct can only shrink the verified set. That is what makes a new tier safe to add, and what makes eight of them expensive.",
};

/* ------------------------------------------------------------------- tables */

export const tieTable: TableSpec = {
  id: "ties",
  caption: "The kinds of tie the kernel can check",
  note:
    "A new task is a new tie over the same gates; the kernel does not change per task. What each one proves is stated in the last column: a tie proves faithfulness to source, never that the figure was mapped to the right line.",
  columns: [
    { key: "node", header: "Tie", width: 15 },
    { key: "mech", header: "Mechanism", width: 40 },
    { key: "refusal", header: "Refusal conditions", width: 23 },
    { key: "proves", header: "What it proves", width: 22 },
  ],
  rows: [
    {
      node: "Written cell",
      mech: "Two structurally separate checks: write fidelity, where the captured artifact cell equals the agent's claimed value, and source derivation, where that claim equals the host's independent re-derivation. A final paisa-tight assertion re-checks cell against re-derived value.",
      refusal: "Both must hold before the host will call it derived. Fidelity alone yields written-but-untied, which covers nothing. An uncached, blank or error cell is unverified.",
      proves: "This written cell equals a figure re-derived from source.",
    },
    {
      node: "Filtered total",
      mech: "The kernel re-selects the rows from the predicate and re-derives the sum or count itself, minting its own value only where the claim ties within a paisa.",
      refusal: "Fewer than two contributing cells can only be asserted from source, never derived.",
      proves: "This total is the strict re-sum of the rows the predicate selects.",
    },
    {
      node: "Partition",
      mech: "Proves completeness rather than summation. Row conservation: buckets disjoint and covering the whole money universe. Value conservation: Σ bucket sums equals the kernel's independent re-sum of the column.",
      refusal: "Either conservation failing refuses the tie outright.",
      proves: "These buckets exhaustively and disjointly conserve the column.",
    },
    {
      node: "Grouped tie-out",
      mech: "The kernel forms the groups itself by a key column; per-group control totals must conserve to the grand total; settled and open are classified at a paisa, and the top open items are minted.",
      refusal: "Non-conserving groups refuse. This is the ageing and settlement shape.",
      proves: "These per-key nets conserve, and this is what remains open.",
    },
    {
      node: "Mirror · wall 1",
      mech: "Proves the artifact's hidden mirror tab is a key-identity bijection onto the source column: matched data-region row counts, set-equal keys, per-key equality to the paisa.",
      refusal: "Refuses on uncached, non-money, blank-key or duplicate-key rows. Verified mirror cells carry the source values, not the artifact's.",
      proves: "This tab is the source column, cell for cell.",
    },
    {
      node: "Mirror · wall 2",
      mech: "An independent re-derivation fixpoint seeded from those source-pinned values. A covered cell's re-derived value, never its cache, is threaded forward.",
      refusal: "A leaf not yet grounded never grounds; formulas outside the grammar fall out of the covered set but stay in the coverage universe.",
      proves: "Every formula built on the mirror is re-derivable from source, transitively.",
    },
  ],
};

export const tierTable: TableSpec = {
  id: "tiers",
  caption: "Verification tiers and what actually activates them",
  note:
    "The rightmost column is the one to read carefully. Only the coverage gate and the statement sanity check are both always-on and unavoidable; the strongest structural check is still activated by a sheet-name heuristic, and three tiers are activated by the very party being checked.",
  columns: [
    { key: "tier", header: "Tier", width: 18 },
    { key: "checks", header: "What the host checks", width: 42 },
    { key: "fails", header: "How it fails the verdict", width: 20 },
    { key: "activation", header: "Activation", width: 20, stateful: true },
  ],
  rows: [
    {
      tier: "Coverage gate",
      checks: "Every value-bearing cell the host enumerated from the artifact must be covered by a distinct tie the host re-derived for itself. An undeclared cell is an uncovered cell.",
      fails: "The whole deliverable is refused, naming the uncovered cells.",
      activation: "always-on and unavoidable",
    },
    {
      tier: "Statement sanity",
      checks: "Value-only, read-only: the balance sheet must balance and the trial balance must net to zero. No per-cell ties, no formula requirement, no declaration.",
      fails: "A clean trial balance with an out-of-balance sheet is a hard failure, bounded by the attempt limit.",
      activation: "always-on, detection-gated",
    },
    {
      tier: "Structural identities",
      checks: "Face-statement amount cells must be formulas, not literals (capped at fifty recorded violations). If present only: normalised trial-balance headers, and a quality-check sheet at a hundredth tolerance.",
      fails: "Alongside the kernel; failures enter uncovered and negate the structural conjunct.",
      activation: "name-triggered: a statement-signal sheet name; otherwise not applicable",
    },
    {
      tier: "Concept binding",
      checks: "Concept tuples on per-cell ties: seven required fields (line item, period, unit, scale, currency, sign, entity) plus consistency between the declared period and any fiscal year found in the cell, label or predicate text.",
      fails: "Alongside the kernel; failures enter uncovered and negate the concept conjunct.",
      activation: "always runs, but a missing tuple is only a warning unless strictness is on, and it is off",
    },
    {
      tier: "Formula scan",
      checks: "Broken formulas by brace or array smell and error tokens; cross-sheet references whose target sheet is absent; and the link-chain violation where a face cell references the trial balance directly, bypassing notes.",
      fails: "After the kernel; feeds uncovered and the statement conjunct. Always over-flags rather than fabricating a pass.",
      activation: "model-opt-in: the model must declare it wants this",
    },
    {
      tier: "TB coverage & identities",
      checks: "The host enumerates non-zero trial-balance leaves, skipping header, subtotal, total and group rows, and requires each to be accounted for. It then recomputes each declared accounting identity in strict decimal.",
      fails: "An unmapped account or a failed tie-out enters uncovered; an uncached formula is reclassified as an environment condition.",
      activation: "model-opt-in: the model must declare it wants this",
    },
    {
      tier: "Workbook contract",
      checks: "A source-agnostic declaration of what the workbook must satisfy, compiled into the checks above so that declaring it genuinely runs them.",
      fails: "Structural contract problems enter uncovered and negate the contract conjunct.",
      activation: "model-opt-in: inert, and reported as such, when undeclared",
    },
    {
      tier: "Link preservation",
      checks: "Fails a build that flattened a link-structured source into hardcoded values.",
      fails: "Negates the link conjunct.",
      activation: "off. Fires on any build over a link-rich source, including legitimate inspection builds",
    },
  ],
};

export const exitTable: TableSpec = {
  id: "exits",
  caption: "The fail-closed refusal catalogue",
  note:
    "Every entry returns a structured refusal. None raises into the conversation, and none returns a blanket pass. Read down the middle column: each is a place the system chose to say no rather than guess.",
  columns: [
    { key: "stage", header: "Stage", width: 12 },
    { key: "exit", header: "The refusal", width: 30, tone: "bad" },
    { key: "cond", header: "Condition", width: 58 },
  ],
  rows: [
    { stage: "preflight", exit: "not a deliverable", cond: "An output filename looks diagnostic and the user did not ask for a diagnostic." },
    { stage: "preflight", exit: "the output is never saved", cond: "A declared output name does not appear in the code, or no save call exists anywhere in it." },
    { stage: "staging", exit: "path escapes the read-root", cond: "A source path resolves outside the profile. The bytes are never copied into the jail." },
    { stage: "spawn", exit: "sandbox unavailable", cond: "Preconditions not all satisfied: the jail, the scope manager, an unprivileged user namespace, a compilable filter. Returns without spawning." },
    { stage: "spawn", exit: "no syscall filter", cond: "The filter failed to compile, so the build does not run. The belt is mandatory, not best-effort." },
    { stage: "build", exit: "timed out", cond: "The scope is killed by walking its process list, confirmed emptied, and never retried." },
    { stage: "build", exit: "exception inside the jail", cond: "Any exception, including a deliberate exit, recorded as its last few thousand characters." },
    { stage: "validate", exit: "nothing was written", cond: "A declared output is missing and the build produced no artifact at all." },
    { stage: "validate", exit: "wanted file absent", cond: "Something was written, but not the file that was promised." },
    { stage: "validate", exit: "source could not be read", cond: "The above, plus a reported build error, relabelled to steer a fix inside the same build script rather than a second job." },
    { stage: "capture", exit: "unsafe path", cond: "A symlink, a parent traversal, or a non-regular file in the output path. No byte is ever read." },
    { stage: "floor", exit: "diagnostic-only build", cond: "A print-only script, or an empty template produced where ties or contracts were declared." },
    { stage: "floor", exit: "declared structure not met", cond: "A declared structural contract fails. Yields structure-not-ok, which is never the same as verified." },
    { stage: "kernel", exit: "unverified", cond: "An uncached, blank or error cell, or no recalculation engine was available." },
    { stage: "kernel", exit: "written, not tied to source", cond: "Write fidelity held but source derivation did not. Covers nothing." },
    { stage: "kernel", exit: "re-derivation refused", cond: "An uncached cell, or a value-bearing non-money cell, refusing to silently treat it as zero." },
    { stage: "kernel", exit: "ambiguous money", cond: "A locale-ambiguous decimal-comma string. Refusing to guess a magnitude, because guessing wrong is a thousand-fold error." },
    { stage: "kernel", exit: "outside the grammar", cond: "An unlisted function, an absent leaf, self-reference, division by zero, or a non-finite result." },
    { stage: "tiers", exit: "the statements do not balance", cond: "Assets and equity-plus-liabilities disagree over a trial balance that itself nets clean." },
    { stage: "egress", exit: "invariant fails to re-derive", cond: "A declared invariant does not re-derive from the immutable source snapshot." },
    { stage: "egress", exit: "egress refused", cond: "Quarantine. Only quarantined paths are returned." },
  ],
};

export const threatTable: TableSpec = {
  id: "threats",
  caption: "Threat model against structural guard",
  note:
    "Sorted by class, to keep the two guarantees distinct. Confinement rows bound the blast radius of arbitrary code; verification rows bound what may be believed. Neither substitutes for the other.",
  columns: [
    { key: "mode", header: "Failure mode", width: 34 },
    { key: "guard", header: "The guard that makes it impossible", width: 48 },
    { key: "cls", header: "Class", width: 18, stateful: true },
  ],
  rows: [
    { mode: "A plausible but wrong total is typed into the workbook", guard: "The host re-derives every figure; a single declassifier the model cannot call is the only route to a trusted value.", cls: "verification" },
    { mode: "Only the cells that happen to tie are declared", guard: "The coverage universe is enumerated by the host from the artifact, so an undeclared value cell is an uncovered cell.", cls: "verification" },
    { mode: "Extra sheets carry undeclared figures", guard: "The sheet set is host-derived rather than taken from the declaration.", cls: "verification" },
    { mode: "A formula cell carries a forged cached value", guard: "The fixpoint threads re-derived values forward, never caches, so a forged cache disagrees and never grounds.", cls: "verification" },
    { mode: "The artifact is verified against itself", guard: "Three guards keep source and artifact hashes disjoint; circular provenance is unrepresentable.", cls: "verification" },
    { mode: "A locale-ambiguous string is read a thousand-fold off", guard: "The money engine raises rather than choosing a magnitude.", cls: "verification" },
    { mode: "A NaN defeats the tolerance comparison", guard: "Comparisons are written as a negated less-than-or-equal, so a poisoned delta fails closed.", cls: "verification" },
    { mode: "An empty workbook reads as green", guard: "The gate requires a non-empty universe; vacuity is not a pass.", cls: "verification" },
    { mode: "Every figure ties, but into the wrong line", guard: "Only partially. An accounting identity cannot hold across a misclassification, and that check is now always-on, but a mis-captioned figure that still balances passes.", cls: "verification" },
    { mode: "Injected build code exfiltrates a token", guard: "Empty network namespace, cleared environment, sealed import path, an import blocker, and sockets constrained to the Unix domain.", cls: "confinement" },
    { mode: "A symlink in the output points at another profile's database", guard: "Resolution beneath the root with no symlink following, a regular-file check on the descriptor, and a copy by descriptor.", cls: "confinement" },
    { mode: "Recalculation overwrites a sibling workbook", guard: "The child-controlled name is resolved through the descriptor-anchored guard before the conversion runs.", cls: "confinement" },
    { mode: "A runaway allocation takes down the host", guard: "A memory ceiling on a nested cgroup scope, with an address-space limit beneath it for a clean error.", cls: "confinement" },
    { mode: "A fork bomb", guard: "A task limit and the process namespace, deliberately not a per-user process limit, which would break threaded builds.", cls: "confinement" },
    { mode: "A double-forked grandchild survives the timeout", guard: "The kill walks the process list of the exact named scope rather than a process group.", cls: "confinement" },
    { mode: "A forged verified flag is planted on disk", guard: "The job store is an untrusted cache; a resume reloads inputs only and re-verifies.", cls: "authority" },
    { mode: "A forged durable record blesses an untied artifact", guard: "Authority is a process-local set populated by the gate; the record is never consulted at egress.", cls: "authority" },
  ],
};

export const routingTable: TableSpec = {
  id: "routing",
  caption: "The escalation policy, evaluated in order",
  note: "The first matching clause wins. Note clause 2: attributing a failure to the environment rather than the model is what keeps the loop convergent.",
  columns: [
    { key: "n", header: "#", width: 5 },
    { key: "cond", header: "Condition", width: 30 },
    { key: "route", header: "Routing", width: 13, stateful: true },
    { key: "why", header: "Rationale", width: 52 },
  ],
  rows: [
    { n: "1", cond: "the verdict is verified", route: "seal", why: "Nothing further to do; the artifact is released and registered." },
    { n: "2", cond: "the only failures are uncached formulas", route: "environment", why: "A missing recalculation engine is not a model error. Explicitly does not charge the model's repair budget. Charging it would produce a loop the model cannot exit." },
    { n: "3", cond: "a fast-escalate class: semantic identity, unclassified source", route: "escalate", why: "Not model-repairable. Retrying spends attempts on a class of failure that more code cannot fix." },
    { n: "4", cond: "the normalised code hash repeats", route: "escalate", why: "The model has resubmitted the same build. Further attempts are definitionally non-improving." },
    { n: "5", cond: "two consecutive non-improving attempts", route: "escalate", why: "Progress has stalled even though the code changed." },
    { n: "6", cond: "the attempt count reaches three", route: "escalate", why: "A hard ceiling, independent of any progress signal." },
    { n: "7", cond: "otherwise", route: "retry", why: "Bounded feedback is assembled and returned for a repair the model may read but cannot bless." },
  ],
};

export const allTables: TableSpec[] = [
  tieTable,
  tierTable,
  exitTable,
  threatTable,
  routingTable,
];
