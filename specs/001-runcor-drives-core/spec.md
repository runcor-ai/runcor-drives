# Feature Specification: runcor-drives v1.0 — Four Drives + Aggregator

**Feature Branch**: `001-runcor-drives-core`
**Created**: 2026-05-04

## Summary

Standalone TypeScript library implementing the 4 drives of the runcor cognitive substrate: resource pressure, curiosity, reactivity, coherence. Each drive is a pure function — given its specific inputs, returns a `PressureSignal`. An aggregator composes the four into a unified `DrivePressure`. No persistence. No survival drive.

## User Scenarios

### US1 — Compute resource pressure (P1)

```ts
import { resourcePressure } from 'runcor-drives';
const signal = resourcePressure({
  remaining: 38, total: 100, burnPerCycle: 6, cyclesUsed: 14,
});
// signal: { intensity: 0.7, label: 'urgent', evidence: { runwayCycles: 6.3 } }
```

**Acceptance**:
1. With ample runway → low intensity (< 0.3), label 'comfortable'
2. With < 5 cycles runway → high intensity (> 0.7), label 'urgent'
3. With < 1 cycle → maximum intensity (1.0), label 'exhausted'

### US2 — Compute curiosity drive (P1)

```ts
import { curiosityPressure } from 'runcor-drives';
const signal = curiosityPressure({
  exploredAreas: ['marketing', 'product'],
  knownAreas: ['marketing', 'product', 'sales', 'finance', 'legal'],
  recentExplorationCycles: 5, // cycles since last new area explored
});
// signal: { intensity: ..., label: ..., evidence: { unexploredCount: 3, ... } }
```

**Acceptance**:
1. All known areas explored → low intensity
2. Many unexplored areas + long since exploration → high intensity
3. Recent exploration → reduced intensity (cooldown)

### US3 — Compute reactivity drive (P1)

```ts
const signal = reactivityPressure({
  pendingEvents: [
    { kind: 'inbound-email', urgency: 'high', age: 0 },
    { kind: 'overdue-commitment', urgency: 'medium', age: 3 },
  ],
});
```

**Acceptance**:
1. No pending events → 0 intensity, 'quiet'
2. High-urgency event → high intensity, 'demanding'
3. Multiple events compose (max + small accumulation)

### US4 — Compute coherence drive (P1)

```ts
const signal = coherencePressure({
  selfTheoryClaims: ['I value evidence over speed', 'I avoid premature commitments'],
  recentActions: [
    { action: 'committed without evidence', confidence: 0.8 },
    { action: 'rushed decision', confidence: 0.7 },
  ],
});
```

**Acceptance**:
1. Actions align with self-theory → low intensity, 'aligned'
2. Multiple action-theory mismatches → high intensity, 'drifting'
3. Aggregator surfaces this as a dialectic-trigger candidate (returned but not auto-fired)

### US5 — Aggregate all drives (P1)

```ts
const pressure = computeDrives({
  resource: { remaining: 38, total: 100, burnPerCycle: 6, cyclesUsed: 14 },
  curiosity: { exploredAreas: [...], knownAreas: [...], recentExplorationCycles: 5 },
  reactivity: { pendingEvents: [...] },
  coherence: { selfTheoryClaims: [...], recentActions: [...] },
});
// pressure: { resource, curiosity, reactivity, coherence, dominantDrive, summary }
```

**Acceptance**:
1. `dominantDrive` names the highest-intensity drive
2. `summary` is a string suitable for prompt-injection (≤ 200 chars)
3. Each individual signal is preserved in the output

### US6 — Render pressure as prompt-injection block (P2)

```ts
const block = renderPressureBlock(pressure);
// block: human-readable text suitable for LLM consumption,
//        explaining current pressures and which drive is dominant
```

## Requirements

- **FR-001**: Four drive functions: `resourcePressure`, `curiosityPressure`, `reactivityPressure`, `coherencePressure`
- **FR-002**: Each returns `PressureSignal { intensity: 0-1, label: string, evidence: object }`
- **FR-003**: `computeDrives()` aggregator combines all four into a `DrivePressure`
- **FR-004**: System MUST NOT persist any state
- **FR-005**: System MUST NOT call LLMs or external APIs
- **FR-006**: System MUST NOT modify any other runcor sibling
- **FR-007**: System MUST NOT include a survival drive
- **FR-008**: TypeScript strict mode

## Key Entities

- **PressureSignal** — single drive output `{ intensity, label, evidence }`
- **DrivePressure** — aggregated output `{ resource, curiosity, reactivity, coherence, dominantDrive, summary }`
- **ResourceInputs** — inputs for resourcePressure
- **CuriosityInputs** — inputs for curiosityPressure
- **ReactivityInputs** — inputs for reactivityPressure
- **CoherenceInputs** — inputs for coherencePressure

## Success Criteria

- **SC-001**: Each drive is computable with no I/O, no async, no shared state
- **SC-002**: Bundle ≤ 10KB
- **SC-003**: Zero runtime dependencies
- **SC-004**: Zero modifications to other runcor siblings
- **SC-005**: No survival drive ever introduced (Constitution Principle II)

## Constitutional Alignment

- Principle I → SC-004
- Principle II → FR-007, SC-005
- Principle III → FR-004, FR-005, SC-001
- Principle IV → FR-002, FR-003, US5, US6
- Principle V → SC-002, SC-003
