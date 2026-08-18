/** Shared types for the architecture diagram data. */

export type Tone =
  | "neutral"
  | "source"
  | "artifact"
  | "accent"
  | "ok"
  | "bad"
  | "plate";

/**
 * One stage of the host pipeline (Figure: PipelineDiagram).
 *
 * A stage carries a name and, at most, the two refusals that characterise it. Any
 * fuller account of what a stage does belongs in the prose beside the plate. A
 * figure that has to be read line by line is a paragraph with extra steps.
 */
export interface Stage {
  id: string;
  /** section reference, e.g. "§3.3" */
  ref: string;
  title: string;
  /** true where the model's own code is running; drawn hatched */
  untrusted?: boolean;
  /** fail-closed exits, in the refusal column beside the stage */
  refuses?: string[];
}

/** A rule across the plate marking a change in the trust status of the data. */
export interface Boundary {
  /** drawn above this stage id */
  beforeStage: string;
  label: string;
  note: string;
}

/** One half of the reference architecture (Figure: ReferenceArchitecture). */
export interface ArchLane {
  id: string;
  title: string;
  /** small letterspaced tag in the corner of the box */
  tag: string;
  lines: string[];
}

/** One nested ring of the sandbox (Figure: ConfinementLayers). */
export interface ConfinementRing {
  label: string;
  note?: string;
}

/** A stage of the verification kernel (Figure: KernelDataflow). */
export interface KernelStage {
  id: string;
  title: string;
  note?: string;
  /** rendered as a row of small chips instead of a note line */
  chips?: string[];
  tone?: Tone;
}

/** One wall of the mirror construction (Figure: MirrorFixpoint). */
export interface MirrorWall {
  title: string;
  claim: string;
  checks: string[];
  refuses: string;
}

/** One branch of the egress decision (Figure: EgressDecision). */
export interface EgressBranch {
  id: string;
  verdict: string;
  outcome: string;
  tone: Extract<Tone, "ok" | "accent" | "bad">;
}

/** Generic reference-table shapes (RefTable). */
export interface TableColumn {
  key: string;
  header: string;
  /** percentage width */
  width: number;
  mono?: boolean;
  tone?: Tone;
  /** Colour cell values green/red when they read as a state word (on/off/dark/seal/escalate…). */
  stateful?: boolean;
}

export type TableRow = Record<string, string>;

export interface TableSpec {
  id: string;
  caption: string;
  note?: string;
  columns: TableColumn[];
  rows: TableRow[];
}
