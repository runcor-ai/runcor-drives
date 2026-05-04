// Public types for runcor-drives.

export interface PressureSignal {
  /** 0-1 — strength of the drive's pull on the agent. */
  intensity: number;
  /** Short label characterizing the intensity (drive-specific). */
  label: string;
  /** Drive-specific evidence — explains *why* the intensity is what it is. */
  evidence: Record<string, unknown>;
}

// ── Resource drive ──────────────────────────────────────────────────────────

export interface ResourceInputs {
  /** Remaining budget/runway/capacity (any unit, must be consistent with `total`). */
  remaining: number;
  /** Original budget/runway/capacity. */
  total: number;
  /** Burn per cycle (same unit as remaining/total). */
  burnPerCycle: number;
  /** Cycles already used. */
  cyclesUsed: number;
}

// ── Curiosity drive ─────────────────────────────────────────────────────────

export interface CuriosityInputs {
  /** Areas/topics the agent has explored. */
  exploredAreas: ReadonlyArray<string>;
  /** Areas/topics the agent KNOWS exist (from memory, world model, etc.). */
  knownAreas: ReadonlyArray<string>;
  /** Cycles since the agent last explored a previously-unseen area. */
  recentExplorationCycles: number;
}

// ── Reactivity drive ────────────────────────────────────────────────────────

export type EventUrgency = 'low' | 'medium' | 'high' | 'critical';

export interface EnvironmentEvent {
  kind: string;
  urgency: EventUrgency;
  /** Cycles since the event arrived (0 = just now). */
  age: number;
}

export interface ReactivityInputs {
  pendingEvents: ReadonlyArray<EnvironmentEvent>;
}

// ── Coherence drive ─────────────────────────────────────────────────────────

export interface ActionRecord {
  action: string;
  /** Confidence the agent reported when acting (0-1). */
  confidence: number;
  /** Optional metadata for the dialectic to inspect. */
  metadata?: Record<string, unknown>;
}

export interface CoherenceInputs {
  /** Stated commitments / values from the agent's self-theory. */
  selfTheoryClaims: ReadonlyArray<string>;
  /** Recent actions the agent took. */
  recentActions: ReadonlyArray<ActionRecord>;
  /** Optional explicit mismatches the consumer has already detected. */
  knownMismatches?: ReadonlyArray<{ claim: string; action: string }>;
}

// ── Aggregator ──────────────────────────────────────────────────────────────

export interface DrivePressureInputs {
  resource?: ResourceInputs;
  curiosity?: CuriosityInputs;
  reactivity?: ReactivityInputs;
  coherence?: CoherenceInputs;
}

export type DriveName = 'resource' | 'curiosity' | 'reactivity' | 'coherence';

export interface DrivePressure {
  resource?: PressureSignal;
  curiosity?: PressureSignal;
  reactivity?: PressureSignal;
  coherence?: PressureSignal;
  /** The drive with the highest intensity. Undefined if no drives were supplied. */
  dominantDrive?: DriveName;
  /** Maximum intensity across all supplied drives. */
  maxIntensity: number;
  /** Short summary suitable for prompt injection (≤ 200 chars). */
  summary: string;
}
